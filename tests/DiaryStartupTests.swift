import UIKit
import WebKit
import XCTest
@testable import FitDiary

@MainActor
final class DiaryStartupTests: XCTestCase {
    private let planTitles = ["上肢训练", "腰腹臀腿训练", "腰背徒手训练", "膝盖恢复", "坐姿拉伸"]
    private let recordsKey = "training-records-v1"

    private func diary() throws -> WKWebView {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        let window = try XCTUnwrap(scenes.flatMap(\.windows).first { $0.isKeyWindow })
        return try XCTUnwrap(window.rootViewController?.view.subviews.compactMap { $0 as? WKWebView }.first)
    }

    private func waitFor(_ expression: String, in web: WKWebView) async throws {
        let deadline = Date().addingTimeInterval(12)
        while Date() < deadline {
            if (try? await web.evaluateJavaScript(expression)) as? Bool == true { return }
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        XCTFail("Timed out waiting for \(expression)")
        throw NSError(domain: "DiaryStartupTests", code: 1)
    }

    private func waitForHome(in web: WKWebView) async throws {
        try await waitFor("document.querySelectorAll('.plan').length === \(planTitles.count)", in: web)
    }

    // Never overwrite an existing training day or restore an outdated copy of other days.
    private func syntheticRecord(day: String, exercise: String) throws -> String {
        let prefix = "lianji-v1/\(day)/"
        let key = prefix + exercise
        let stored = UserDefaults.standard.object(forKey: recordsKey)
        let existing = stored as? [String: String]
        try XCTSkipIf(stored != nil && existing == nil, "Unexpected training record format")
        try XCTSkipIf(existing?.keys.contains { $0.hasPrefix(prefix) } == true, "Test date already has a record")
        addTeardownBlock { [recordsKey] in
            let storage = UserDefaults.standard
            if var records = storage.dictionary(forKey: recordsKey), records.removeValue(forKey: key) != nil {
                storage.set(records, forKey: recordsKey)
            }
        }
        return key
    }

    func testEntryAcceptsBundleAliasesAndRejectsOtherPages() throws {
        let files = FileManager.default
        let directory = files.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try files.createDirectory(at: directory, withIntermediateDirectories: true)
        defer { try? files.removeItem(at: directory) }
        let folder = directory.appendingPathComponent("dist")
        try files.createDirectory(at: folder, withIntermediateDirectories: false)
        let entry = folder.appendingPathComponent("index.html")
        try Data().write(to: entry)
        let alias = directory.appendingPathComponent("alias")
        try files.createSymbolicLink(at: alias, withDestinationURL: folder)
        let aliasedEntry = alias.appendingPathComponent("index.html")
        XCTAssertTrue(DiaryController.allowsEntry(aliasedEntry, entryPoint: entry))
        XCTAssertTrue(DiaryController.allowsEntry(entry, entryPoint: aliasedEntry))
        XCTAssertFalse(DiaryController.allowsEntry(directory.appendingPathComponent("index.html"), entryPoint: entry))
        XCTAssertFalse(DiaryController.allowsEntry(URL(string: "https://example.com/index.html")!, entryPoint: entry))
    }

    func testSceneLoadsTrainingHome() async throws {
        let web = try diary()
        try await waitForHome(in: web)
        let cards = try await web.evaluateJavaScript("Array.from(document.querySelectorAll('.plan h3'), e => e.textContent)")
        XCTAssertEqual(cards as? [String], planTitles)
        try await waitFor("Array.from(document.querySelectorAll('.plan img')).every(i => i.naturalWidth > 0)", in: web)
    }

    func testTouchTargetsAcrossDiaryPages() async throws {
        let web = try diary()
        try await waitFor("!!document.querySelector('.plan')", in: web)
        let pages = [
            ("category/upper", ".move-row"),
            ("exercise/seated-knee-press", ".set-row"),
            ("category/stretch", ".move-row"),
            ("exercise/seated-hand-foot-stretch", ".set-row"),
            ("calendar/2000-01-03", ".calendar-grid"),
            ("stats/2000-01-03", ".chart"),
            ("home", ".plan")
        ]
        let targetSizes = """
            Array.from((document.querySelector('dialog[open]') || document)
                .querySelectorAll('a[href], button, input[type=number]'))
                .map(e => e.getBoundingClientRect()).filter(r => r.width && r.height)
                .every(r => r.width >= 44 && r.height >= 44)
            """
        for (page, selector) in pages {
            _ = try await web.evaluateJavaScript("location.hash = '#/\(page)'; true")
            try await waitFor("!!document.querySelector('\(selector)')", in: web)
            let fits = try await web.evaluateJavaScript(targetSizes)
            XCTAssertEqual(fits as? Bool, true, page)
        }
        _ = try await web.evaluateJavaScript("document.querySelector('[data-pick]').click(); true")
        try await waitFor("!!document.querySelector('dialog[open]')", in: web)
        let dialogFits = try await web.evaluateJavaScript(targetSizes)
        XCTAssertEqual(dialogFits as? Bool, true)
        _ = try await web.evaluateJavaScript("document.querySelector('[data-close]').click(); true")
    }

    func testVideoPlansLoadOfflineDemonstrations() async throws {
        let web = try diary()
        let plans: [(String, [(id: String, unit: String)])] = [
            ("upper", [("standing-shoulder-rotation", "次"), ("standing-goalpost", "次"),
                       ("standing-lateral-raise", "次"), ("standing-overhead-extension", "次"),
                       ("dumbbell-thruster", "次")]),
            ("core", [("seated-double-knee-lift", "次"), ("seated-knee-press", "次/侧"),
                      ("seated-cross-crunch", "次/侧"), ("seated-open-tuck", "次")]),
            ("stretch", [("seated-scapula-stretch", "秒/侧"), ("seated-neck-stretch", "秒"),
                         ("seated-hand-foot-stretch", "秒/侧")])
        ]
        try await waitForHome(in: web)
        for (category, exercises) in plans {
            let ids = exercises.map { $0.id }
            _ = try await web.evaluateJavaScript("location.hash = '#/category/\(category)/2000-01-03'; true")
            try await waitFor("!!document.querySelector('.move-row[href*=\(ids[0])]')", in: web)
            let displayed = try await web.evaluateJavaScript("Array.from(document.querySelectorAll('.move-row'), a => a.hash.split('/')[2])")
            XCTAssertEqual(displayed as? [String], ids)
            for (id, unit) in exercises {
                _ = try await web.evaluateJavaScript("document.querySelector('.move-row[href*=\(id)]').click(); true")
                try await waitFor("!!document.querySelector('.demo[src$=\"/\(id).svg\"]')?.naturalWidth", in: web)
                try await waitFor("document.querySelector('.set-row > span').textContent === '\(unit)'", in: web)
                try await waitFor("document.documentElement.scrollWidth <= innerWidth", in: web)
                _ = try await web.evaluateJavaScript("document.querySelector('[data-media=video]').click(); true")
                try await waitFor("document.querySelector('video[src$=\"/\(id).mp4\"]')?.duration > 0", in: web)
                _ = try await web.evaluateJavaScript("var player = document.querySelector('video'); player.muted = true; player.play().catch(() => {}); true")
                try await waitFor("document.querySelector('video').currentTime > 0", in: web)
                _ = try await web.evaluateJavaScript("document.querySelector('.back').click(); true")
                try await waitFor("!!document.querySelector('.move-row')", in: web)
            }
        }
        _ = try await web.evaluateJavaScript("location.hash = '#/home'; true")
        try await waitForHome(in: web)
    }

    func testSaveAndReopenTrainingDay() async throws {
        let web = try diary()
        try await waitForHome(in: web)
        let day = "2000-01-03"
        let key = try syntheticRecord(day: day, exercise: "back-brace")
        _ = try await web.evaluateJavaScript("location.hash = '#/category/back/\(day)'; true")
        try await waitFor("!!document.querySelector('.move-row')", in: web)
        _ = try await web.evaluateJavaScript("document.querySelector('.move-row[href*=back-brace]').click(); true")
        try await waitFor("!!document.querySelector('[data-add]') && document.querySelector('.demo').naturalWidth > 0", in: web)
        _ = try await web.evaluateJavaScript("document.querySelector('[data-add]').click(); document.querySelector('[data-save]').click(); true")
        try await waitFor("document.querySelector('.log-row[href*=back-brace] p')?.textContent === '5 / 5 次'", in: web)
        XCTAssertEqual(UserDefaults.standard.dictionary(forKey: recordsKey)?[key] as? String, "[5,5]")
        // Recreate the normal scene root to exercise the load from native storage.
        let window = try XCTUnwrap(web.window)
        window.rootViewController = DiaryController()
        window.makeKeyAndVisible()
        let reopened = try diary()
        try await waitForHome(in: reopened)
        let restored = try await reopened.evaluateJavaScript("window.lianji.read('\(key)')")
        XCTAssertEqual(restored as? String, "[5,5]")
        _ = try await reopened.evaluateJavaScript("location.hash = '#/stats/\(day)'; true")
        try await waitFor("document.querySelector('.log-row[href*=back-brace] p')?.textContent === '5 / 5 次'", in: reopened)
        _ = try await reopened.evaluateJavaScript("location.hash = '#/home'; true")
        try await waitForHome(in: reopened)
    }

    func testStretchFromCalendarSavesAndRemovesSecondsPerSide() async throws {
        let web = try diary()
        try await waitForHome(in: web)
        let day = "2000-01-10"
        let exercise = "seated-scapula-stretch"
        let key = try syntheticRecord(day: day, exercise: exercise)
        let link = "[href=\"#/exercise/\(exercise)/\(day)\"]"

        _ = try await web.evaluateJavaScript("location.hash = '#/calendar/\(day)'; true")
        try await waitFor("!!document.querySelector('.calendar-grid')", in: web)
        _ = try await web.evaluateJavaScript("""
            document.querySelector('[data-pick]').click();
            document.querySelector('dialog[open] a[href="#/category/stretch/\(day)"]').click(); true
            """)
        try await waitFor("!!document.querySelector('.move-row\(link)')", in: web)
        _ = try await web.evaluateJavaScript("document.querySelector('.move-row\(link)').click(); true")
        try await waitFor("!!document.querySelector('[data-val]')", in: web)
        _ = try await web.evaluateJavaScript("""
            document.querySelector('[data-val]').value = '12';
            document.querySelector('[data-val]').dispatchEvent(new Event('input', {bubbles: true}));
            document.querySelector('[data-save]').click(); true
            """)
        try await waitFor("document.querySelector('.log-row\(link) p')?.textContent === '12 秒/侧'", in: web)
        try await waitFor("!!document.querySelector('.cal-day.chosen i')", in: web)
        XCTAssertEqual(UserDefaults.standard.dictionary(forKey: recordsKey)?[key] as? String, "[12]")
        _ = try await web.evaluateJavaScript("document.querySelector('.log-row\(link)').click(); true")
        try await waitFor("document.querySelector('[data-val]')?.value === '12'", in: web)
        _ = try await web.evaluateJavaScript("document.querySelector('[data-del]').click(); document.querySelector('[data-save]').click(); true")
        try await waitFor("!!document.querySelector('.cal-day.chosen') && !document.querySelector('.cal-day.chosen i, .log-row')", in: web)
        XCTAssertNil(UserDefaults.standard.dictionary(forKey: recordsKey)?[key])
        _ = try await web.evaluateJavaScript("location.hash = '#/home'; true")
        try await waitForHome(in: web)
    }
}
