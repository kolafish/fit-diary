import UIKit
import WebKit
import XCTest
@testable import FitDiary

@MainActor
final class DiaryStartupTests: XCTestCase {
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
        try await waitFor("document.querySelectorAll('.plan').length === 4", in: web)
        let cards = try await web.evaluateJavaScript("Array.from(document.querySelectorAll('.plan h3'), e => e.textContent)")
        XCTAssertEqual(cards as? [String], ["上肢训练", "腰腹臀腿训练", "腰背徒手训练", "膝盖恢复"])
        try await waitFor("Array.from(document.querySelectorAll('.plan img')).every(i => i.naturalWidth > 0)", in: web)
    }

    func testTouchTargetsAcrossDiaryPages() async throws {
        let web = try diary()
        try await waitFor("!!document.querySelector('.plan')", in: web)
        let pages = [
            ("category/upper", ".move-row"),
            ("exercise/seated-knee-press", ".set-row"),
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
        let plans = [
            ("upper", ["standing-shoulder-rotation", "standing-goalpost", "standing-lateral-raise",
                       "standing-overhead-extension", "dumbbell-thruster"]),
            ("core", ["seated-double-knee-lift", "seated-knee-press", "seated-cross-crunch", "seated-open-tuck"])
        ]
        try await waitFor("!!document.querySelector('.plan')", in: web)
        for (category, ids) in plans {
            _ = try await web.evaluateJavaScript("location.hash = '#/category/\(category)/2000-01-03'; true")
            try await waitFor("!!document.querySelector('.move-row[href*=\(ids[0])]')", in: web)
            let displayed = try await web.evaluateJavaScript("Array.from(document.querySelectorAll('.move-row'), a => a.hash.split('/')[2])")
            XCTAssertEqual(displayed as? [String], ids)
            for id in ids {
                _ = try await web.evaluateJavaScript("document.querySelector('.move-row[href*=\(id)]').click(); true")
                try await waitFor("!!document.querySelector('.demo')?.naturalWidth", in: web)
                let unit = ["seated-knee-press", "seated-cross-crunch"].contains(id) ? "次/侧" : "次"
                try await waitFor("document.querySelector('.set-row > span').textContent === '\(unit)'", in: web)
                try await waitFor("document.documentElement.scrollWidth <= innerWidth", in: web)
                _ = try await web.evaluateJavaScript("document.querySelector('[data-media=video]').click(); true")
                try await waitFor("document.querySelector('video')?.duration > 0", in: web)
                _ = try await web.evaluateJavaScript("var player = document.querySelector('video'); player.muted = true; player.play().catch(() => {}); true")
                try await waitFor("document.querySelector('video').currentTime > 0", in: web)
                _ = try await web.evaluateJavaScript("document.querySelector('.back').click(); true")
                try await waitFor("!!document.querySelector('.move-row')", in: web)
            }
        }
        _ = try await web.evaluateJavaScript("location.hash = '#/home'; true")
        try await waitFor("document.querySelectorAll('.plan').length === 4", in: web)
    }

    func testSaveAndReopenTrainingDay() async throws {
        let web = try diary()
        try await waitFor("document.querySelectorAll('.plan').length === 4", in: web)
        // Exercise real controls in an unused synthetic date, leaving existing entries untouched.
        let day = "2000-01-03"
        let key = "lianji-v1/\(day)/back-brace"
        let storage = UserDefaults.standard
        let domain = "training-records-v1"
        try XCTSkipIf(storage.dictionary(forKey: domain)?[key] != nil, "Test date already has a record")
        defer {
            if var records = storage.dictionary(forKey: domain), records.removeValue(forKey: key) != nil {
                storage.set(records, forKey: domain)
            }
        }
        _ = try await web.evaluateJavaScript("location.hash = '#/category/back/\(day)'; true")
        try await waitFor("!!document.querySelector('.move-row')", in: web)
        _ = try await web.evaluateJavaScript("document.querySelector('.move-row[href*=back-brace]').click(); true")
        try await waitFor("!!document.querySelector('[data-add]') && document.querySelector('.demo').naturalWidth > 0", in: web)
        _ = try await web.evaluateJavaScript("document.querySelector('[data-add]').click(); document.querySelector('[data-save]').click(); true")
        try await waitFor("document.querySelector('.log-row[href*=back-brace] p')?.textContent === '5 / 5 次'", in: web)
        XCTAssertEqual((storage.dictionary(forKey: domain)?[key] as? String), "[5,5]")
        // Recreate the normal scene root to exercise the load from native storage.
        let window = try XCTUnwrap(web.window)
        window.rootViewController = DiaryController()
        window.makeKeyAndVisible()
        let reopened = try diary()
        try await waitFor("document.querySelectorAll('.plan').length === 4", in: reopened)
        let restored = try await reopened.evaluateJavaScript("window.lianji.read('\(key)')")
        XCTAssertEqual(restored as? String, "[5,5]")
        _ = try await reopened.evaluateJavaScript("location.hash = '#/stats/\(day)'; true")
        try await waitFor("document.querySelector('.log-row[href*=back-brace] p')?.textContent === '5 / 5 次'", in: reopened)
        _ = try await reopened.evaluateJavaScript("location.hash = '#/home'; true")
        try await waitFor("document.querySelectorAll('.plan').length === 4", in: reopened)
    }
}
