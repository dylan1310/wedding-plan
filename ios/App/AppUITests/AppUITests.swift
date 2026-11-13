import XCTest

final class AppUITests: XCTestCase {
    let app = XCUIApplication()

    override func setUpWithError() throws {
        continueAfterFailure = false
    }

    // Đóng popup sự kiện nếu có (web hiện popup mỗi phiên).
    func dismissEventsIfPresent() {
        let close = app.buttons["Đóng"]
        if close.waitForExistence(timeout: 15) { close.tap() }
    }

    func launchFresh() {
        app.launch()
        dismissEventsIfPresent()
    }

    func tab(_ name: String) -> XCUIElement { app.buttons[name].firstMatch }
    func link(_ name: String) -> XCUIElement { app.links[name].firstMatch }

    func testLaunchShowsHomeWithTabBar() {
        launchFresh()
        for t in ["Trang chủ", "Chuẩn bị", "Khám phá", "Hỏi Hoa", "Của tôi"] {
            XCTAssertTrue(app.links[t].firstMatch.waitForExistence(timeout: 10) || app.buttons[t].firstMatch.exists, "Thiếu tab \(t)")
        }
    }

    func testNavigateBetweenTabs() {
        launchFresh()
        for (t, heading) in [("Của tôi", "Của tôi"), ("Chuẩn bị", "Chuẩn bị"), ("Khám phá", "Khám phá")] {
            let el = app.links[t].firstMatch.exists ? app.links[t].firstMatch : app.buttons[t].firstMatch
            XCTAssertTrue(el.waitForExistence(timeout: 10))
            el.tap()
            XCTAssertTrue(app.staticTexts[heading].firstMatch.waitForExistence(timeout: 10) || app.otherElements[heading].firstMatch.exists, "Không thấy trang \(heading)")
        }
    }

    // Nhập tên ở "Của tôi", thoát hẳn app, mở lại: dữ liệu phải còn (kho native).
    func testNamePersistsAfterRestart() {
        launchFresh()
        let me = app.links["Của tôi"].firstMatch.exists ? app.links["Của tôi"].firstMatch : app.buttons["Của tôi"].firstMatch
        XCTAssertTrue(me.waitForExistence(timeout: 10)); me.tap()
        let setup = app.buttons["Nhập thông tin cưới"].firstMatch
        XCTAssertTrue(setup.waitForExistence(timeout: 10)); setup.tap()
        let field = app.textFields["Tên của anh chị"].firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 10)); field.tap()
        field.typeText("Thu Test")
        // chờ ghi native
        sleep(2)
        app.terminate()
        app.launch()
        dismissEventsIfPresent()
        XCTAssertTrue(app.staticTexts["Thu Test"].firstMatch.waitForExistence(timeout: 15) || app.links["Thu Test"].firstMatch.exists || app.buttons["Thu Test ▾"].exists || app.otherElements.containing(NSPredicate(format: "label CONTAINS 'Thu Test'")).firstMatch.exists, "Tên không còn sau khi mở lại app")
    }

    // Xuất sao lưu phải mở Share sheet native (WKWebView không tải được blob).
    func testExportOpensShareSheet() {
        launchFresh()
        let me = app.links["Của tôi"].firstMatch.exists ? app.links["Của tôi"].firstMatch : app.buttons["Của tôi"].firstMatch
        XCTAssertTrue(me.waitForExistence(timeout: 10)); me.tap()
        let export = app.buttons["Xuất dữ liệu (JSON)"].firstMatch
        var tries = 0
        while !export.isHittable && tries < 8 { app.swipeUp(); tries += 1 }
        XCTAssertTrue(export.waitForExistence(timeout: 10)); export.tap()
        let sheet = app.otherElements["ActivityListView"].firstMatch
        XCTAssertTrue(sheet.waitForExistence(timeout: 15) || app.buttons["Close"].firstMatch.waitForExistence(timeout: 5) || app.navigationBars["UIActivityContentView"].exists, "Share sheet không mở")
    }

    func openSettings() {
        let me = app.links["Của tôi"].firstMatch.exists ? app.links["Của tôi"].firstMatch : app.buttons["Của tôi"].firstMatch
        XCTAssertTrue(me.waitForExistence(timeout: 10)); me.tap()
        let st = app.links.containing(NSPredicate(format: "label CONTAINS %@", "Giao diện sáng tối")).firstMatch
        XCTAssertTrue(st.waitForExistence(timeout: 10))
        scrollTo(st); st.tap()
        if !app.staticTexts["Kết nối AI"].firstMatch.waitForExistence(timeout: 10) { snap("settings-missing-\(Int(Date().timeIntervalSince1970))") }
        XCTAssertTrue(app.staticTexts["Kết nối AI"].firstMatch.exists, "Chưa vào được trang Cài đặt")
    }

    // Lưu ảnh + cây giao diện ra máy host để chẩn đoán (chỉ khi chạy trên Simulator).
    func snap(_ name: String) {
        let dir = ProcessInfo.processInfo.environment["UITEST_SNAP_DIR"] ?? NSTemporaryDirectory()
        try? app.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: dir + "/" + name + ".png"))
        try? app.debugDescription.write(toFile: dir + "/" + name + ".txt", atomically: true, encoding: .utf8)
    }

    // Vuốt xuống rồi vuốt lên (nhẹ) tới khi phần tử bấm được; tránh lướt quá đà bỏ qua phần tử.
    func scrollTo(_ el: XCUIElement) {
        let win = app.windows.firstMatch
        func drag(_ up: Bool) {
            let a = win.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: up ? 0.7 : 0.35))
            let b = win.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: up ? 0.35 : 0.7))
            a.press(forDuration: 0.05, thenDragTo: b)
        }
        var tries = 0
        while !(el.exists && el.isHittable) && tries < 20 { drag(true); tries += 1 }
        tries = 0
        while !(el.exists && el.isHittable) && tries < 20 { drag(false); tries += 1 }
    }

    // Khoá API lưu trong Keychain: còn sau khi thoát hẳn app (khoá giả, không phải khoá thật).
    // Keychain iOS giữ mục sau khi gỡ app, nên test tự ngắt kết nối khoá cũ trước.
    func testApiKeySurvivesRestartViaKeychain() {
        launchFresh()
        openSettings()
        let disconnect = app.buttons["Ngắt kết nối"].firstMatch
        let key = app.secureTextFields.firstMatch
        scrollTo(key)
        if disconnect.exists { disconnect.tap(); sleep(1) }
        if !key.waitForExistence(timeout: 10) { snap("keyfield-missing") }
        XCTAssertTrue(key.exists, "Không thấy ô khoá API"); key.tap()
        key.typeText("TESTKEY-not-real-123")
        XCTAssertTrue(disconnect.waitForExistence(timeout: 5), "Khoá chưa được lưu")
        snap("keychain-before-restart")
        sleep(3)
        app.terminate()
        app.launch(); dismissEventsIfPresent()
        openSettings()
        scrollTo(app.secureTextFields.firstMatch)
        if !disconnect.waitForExistence(timeout: 15) { snap("keychain-after-restart") }
        XCTAssertTrue(disconnect.exists, "Khoá không còn sau khi mở lại")
    }

    // "Xoá vĩnh viễn" phải xoá cả khoá AI trong Keychain.
    func testPermanentDeleteRemovesKeychainKey() {
        launchFresh()
        openSettings()
        let disconnect = app.buttons["Ngắt kết nối"].firstMatch
        let key = app.secureTextFields.firstMatch
        scrollTo(key)
        if disconnect.exists { disconnect.tap(); sleep(1) }
        if !key.waitForExistence(timeout: 10) { snap("keyfield-missing") }
        XCTAssertTrue(key.exists, "Không thấy ô khoá API"); key.tap()
        key.typeText("TESTKEY-not-real-456")
        XCTAssertTrue(disconnect.waitForExistence(timeout: 5), "Khoá chưa được lưu")
        sleep(2)
        // Của tôi -> Thông tin cá nhân -> Xoá tài khoản -> Xoá vĩnh viễn
        app.terminate(); app.launch(); dismissEventsIfPresent()
        let me = app.links["Của tôi"].firstMatch.exists ? app.links["Của tôi"].firstMatch : app.buttons["Của tôi"].firstMatch
        XCTAssertTrue(me.waitForExistence(timeout: 10)); me.tap()
        let profile = app.links.containing(NSPredicate(format: "label CONTAINS %@", "Quản lý hồ sơ")).firstMatch
        scrollTo(profile); XCTAssertTrue(profile.waitForExistence(timeout: 10)); profile.tap()
        let del = app.links["Xoá tài khoản"].firstMatch
        scrollTo(del); XCTAssertTrue(del.waitForExistence(timeout: 10)); del.tap()
        let perm = app.buttons["Xoá vĩnh viễn"].firstMatch
        XCTAssertTrue(perm.waitForExistence(timeout: 10)); perm.tap()
        let alert = app.alerts.firstMatch
        if !alert.waitForExistence(timeout: 10) { print("DEBUG-TREE:\n" + app.debugDescription) }
        XCTAssertTrue(alert.exists, "Không thấy hộp xác nhận")
        alert.buttons.element(boundBy: alert.buttons.count - 1).tap() // nút xác nhận (OK) là nút cuối
        sleep(3)
        app.terminate(); app.launch(); dismissEventsIfPresent()
        openSettings()
        scrollTo(app.secureTextFields.firstMatch)
        XCTAssertTrue(app.secureTextFields.firstMatch.waitForExistence(timeout: 10))
        XCTAssertFalse(disconnect.exists, "Khoá AI vẫn còn sau khi Xoá vĩnh viễn")
    }
}
