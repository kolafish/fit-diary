import UIKit
import WebKit
import XCTest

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

    func testSceneLoadsTrainingHome() async throws {
        let web = try diary()
        try await waitFor("document.querySelectorAll('.plan').length === 4", in: web)
        let cards = try await web.evaluateJavaScript("Array.from(document.querySelectorAll('.plan h3'), e => e.textContent)")
        XCTAssertEqual(cards as? [String], ["上肢训练", "腰腹臀腿训练", "腰背徒手训练", "膝盖恢复"])
        try await waitFor("Array.from(document.querySelectorAll('.plan img')).every(i => i.naturalWidth > 0)", in: web)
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
        _ = try await web.evaluateJavaScript("document.querySelector('.move-row[href*=\u{0022}back-brace\u{0022}]').click(); true")
        try await waitFor("!!document.querySelector('[data-add]') && document.querySelector('.demo').naturalWidth > 0", in: web)
        _ = try await web.evaluateJavaScript("document.querySelector('[data-add]').click(); document.querySelector('[data-save]').click(); true")
        try await waitFor("!!document.querySelector('.log-row') && document.querySelector('.log-row').innerText.includes('5 / 5')", in: web)
        XCTAssertEqual((storage.dictionary(forKey: domain)?[key] as? String), "[5,5]")
        // Recreate the normal scene root to exercise the load from native storage.
        let controllerClass = try XCTUnwrap(web.window?.rootViewController.map { type(of: $0) })
        let window = try XCTUnwrap(web.window)
        window.rootViewController = controllerClass.init()
        window.makeKeyAndVisible()
        let reopened = try diary()
        try await waitFor("document.querySelectorAll('.plan').length === 4", in: reopened)
        _ = try await reopened.evaluateJavaScript("location.hash = '#/stats/\(day)'; true")
        try await waitFor("!!document.querySelector('.log-row') && document.querySelector('.log-row').innerText.includes('5 / 5')", in: reopened)
        _ = try await reopened.evaluateJavaScript("location.hash = '#/home'; true")
        try await waitFor("document.querySelectorAll('.plan').length === 4", in: reopened)
    }
}
