import XCTest

final class AppUITests: XCTestCase {
    let app = XCUIApplication()

    override func setUpWithError() throws {
        continueAfterFailure = false
    }

    // Vùng giao diện được tìm theo landmark + aria-label trong src/App.jsx (WKWebView không đưa data-testid
    // vào cây accessibility). WebKit nối vai trò vào nhãn ("Điều hướng chính, complementary"), nên so khớp phần đầu.
    func landmark(_ label: String) -> XCUIElement {
        app.otherElements.matching(NSPredicate(format: "label BEGINSWITH %@", label)).firstMatch
    }
    func tabBar() -> XCUIElement { landmark("Điều hướng chính") }
    func mainContent() -> XCUIElement { app.otherElements["main"].firstMatch }

    // Tab ở thanh điều hướng chính: một truy vấn duy nhất, không dò links/buttons.
    func tab(_ name: String) -> XCUIElement { tabBar().links[name].firstMatch }

    // Mở app và chờ giao diện sẵn sàng (thanh điều hướng chính đã render). Không còn popup sự kiện để đóng.
    func launchFresh() {
        app.launch()
        XCTAssertTrue(tabBar().waitForExistence(timeout: 20), "App chưa hiện thanh điều hướng sau khi mở")
    }

    func testLaunchShowsHomeWithTabBar() {
        launchFresh()
        XCTAssertTrue(tabBar().waitForExistence(timeout: 10), "Thiếu thanh điều hướng chính")
        for t in ["Trang chủ", "Chuẩn bị", "Khám phá", "Hỏi Hoa", "Của tôi"] {
            XCTAssertTrue(tab(t).waitForExistence(timeout: 10), "Thiếu tab \(t)")
        }
    }

    // iPad xoay ngang (bố cục ≥901px: thanh bên + thanh trên cùng): nội dung không được nằm dưới thanh trạng thái.
    // Chiều cao thanh trạng thái lấy từ SpringBoard; nếu iOS không đưa phần tử đó ra thì dùng 24pt (thanh trạng thái iPad).
    func testIPadLandscapeContentClearsStatusBar() throws {
        guard UIDevice.current.userInterfaceIdiom == .pad else { throw XCTSkip("Chỉ áp dụng cho iPad") }
        launchFresh()
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let win = app.windows.firstMatch
        let wide = expectation(for: NSPredicate { _, _ in win.frame.width > win.frame.height }, evaluatedWith: nil)
        wait(for: [wide], timeout: 10)
        let logo = tabBar().staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "Plan Cưới")).firstMatch
        XCTAssertTrue(logo.waitForExistence(timeout: 10), "Không thấy thanh bên khi xoay ngang")
        let sb = XCUIApplication(bundleIdentifier: "com.apple.springboard").statusBars.firstMatch
        let barBottom = sb.exists && sb.frame.height > 0 ? sb.frame.maxY : 24
        snap("ipad-landscape")
        XCTAssertGreaterThanOrEqual(logo.frame.minY, barBottom, "Logo thanh bên nằm dưới thanh trạng thái (y=\(logo.frame.minY), thanh=\(barBottom))")
        let top = landmark("Thanh trên cùng")
        XCTAssertTrue(top.waitForExistence(timeout: 5), "Thiếu thanh trên cùng")
        let first = top.descendants(matching: .any).matching(NSPredicate(format: "elementType IN %@", [XCUIElement.ElementType.staticText.rawValue, XCUIElement.ElementType.button.rawValue, XCUIElement.ElementType.link.rawValue])).firstMatch
        XCTAssertTrue(first.exists, "Thanh trên cùng không có nội dung")
        XCTAssertGreaterThanOrEqual(first.frame.minY, barBottom, "Nội dung thanh trên cùng nằm dưới thanh trạng thái (y=\(first.frame.minY), thanh=\(barBottom))")
    }

    // Tiêu đề trang được tìm trong vùng <main>, không lẫn với nhãn tab cùng tên.
    func testNavigateBetweenTabs() {
        launchFresh()
        for (t, heading) in [("Của tôi", "Của tôi"), ("Chuẩn bị", "Chuẩn bị cưới"), ("Khám phá", "Khám phá")] {
            let el = tab(t)
            XCTAssertTrue(el.waitForExistence(timeout: 10), "Thiếu tab \(t)")
            el.tap()
            XCTAssertTrue(mainContent().staticTexts[heading].firstMatch.waitForExistence(timeout: 10), "Không thấy trang \(heading)")
        }
    }

    // Thay toàn bộ giá trị của ô nhập (không phụ thuộc dữ liệu cũ trên Simulator): đặt con trỏ ở cuối ô,
    // xoá đúng số ký tự đang có, xác nhận ô rỗng, gõ giá trị mới và xác nhận ô chứa đúng giá trị đó.
    // WKWebView trả placeholder làm value khi ô rỗng.
    func replaceText(_ field: XCUIElement, with text: String, placeholder: String) {
        field.tap()
        let current = (field.value as? String) ?? ""
        let existing = current == placeholder ? "" : current
        if !existing.isEmpty {
            field.coordinate(withNormalizedOffset: CGVector(dx: 0.97, dy: 0.5)).tap()
            field.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: existing.count))
        }
        let cleared = (field.value as? String) ?? ""
        XCTAssertTrue(cleared.isEmpty || cleared == placeholder, "Ô chưa được xoá hết, còn: '\(cleared)'")
        field.typeText(text)
        XCTAssertEqual(field.value as? String, text, "Ô không chứa đúng giá trị vừa nhập")
    }

    func nameField() -> XCUIElement { app.textFields["Tên của anh chị"].firstMatch }

    // Mở form "Nhập thông tin cưới" ở "Của tôi" và gõ tên mới (thay hẳn tên cũ nếu có). Chưa bấm Lưu.
    func typeNameDraft(_ name: String) {
        openMe()
        let setup = app.buttons["Nhập thông tin cưới"].firstMatch
        XCTAssertTrue(setup.waitForExistence(timeout: 10)); setup.tap()
        let field = nameField()
        XCTAssertTrue(field.waitForExistence(timeout: 10))
        replaceText(field, with: name, placeholder: "Tên của anh chị")
    }

    // Mép trên của phần bị bàn phím che: bàn phím, hoặc thanh phụ kiện form của WKWebView nằm ngay trên nó.
    func keyboardTopY() -> CGFloat {
        let kb = app.keyboards.firstMatch
        XCTAssertTrue(kb.waitForExistence(timeout: 10), "Bàn phím chưa mở")
        var top = kb.frame.minY
        let win = app.windows.firstMatch.frame
        for bar in app.toolbars.allElementsBoundByIndex where bar.exists && bar.frame.minY > win.midY {
            top = min(top, bar.frame.minY)
        }
        return top
    }

    // Đặt tên và bấm Lưu khi bàn phím VẪN MỞ: nút Lưu phải nằm trọn trong phần màn hình còn thấy
    // (dưới sticky header, trên bàn phím). Chờ bố cục ổn định bằng điều kiện hình học, không chờ theo giờ.
    func enterName(_ name: String) {
        typeNameDraft(name)
        let save = app.buttons["Lưu"].firstMatch
        XCTAssertTrue(save.exists, "Form thông tin cưới thiếu nút Lưu")
        let header = stickyHeaderMaxY()
        let visible = NSPredicate { _, _ in
            let top = self.keyboardTopY()
            let f = save.frame
            return f.maxY <= top + 1 && f.minY >= header - 1
        }
        if XCTWaiter().wait(for: [XCTNSPredicateExpectation(predicate: visible, object: nil)], timeout: 10) != .completed {
            snap("save-under-keyboard-\(Int(Date().timeIntervalSince1970))")
        }
        XCTAssertTrue(app.keyboards.firstMatch.exists, "Bàn phím đã đóng: phép thử không còn kiểm được nút Lưu khi bàn phím mở")
        let top = keyboardTopY(), f = save.frame
        XCTAssertLessThanOrEqual(f.maxY, top + 1, "Nút Lưu bị bàn phím che (Lưu \(f), mép bàn phím \(top))")
        XCTAssertGreaterThanOrEqual(f.minY, header - 1, "Nút Lưu bị sticky header che (Lưu \(f), header \(header))")
        XCTAssertTrue(save.isHittable, "Nút Lưu không chạm được khi bàn phím mở"); save.tap()
        XCTAssertTrue(text("Đã cập nhật thông tin cưới").waitForExistence(timeout: 10), "Không báo đã lưu")
    }

    // Form đang mở đúng bản nháp đã gõ (kèm thông báo khôi phục), rồi Huỷ để dọn nháp.
    func assertDraftRestoredThenDiscard(_ name: String, _ why: String) {
        XCTAssertTrue(nameField().waitForExistence(timeout: 15), "Form không tự mở lại bản nháp \(why)")
        XCTAssertEqual(nameField().value as? String, name, "Bản nháp không được khôi phục đúng \(why)")
        XCTAssertTrue(text("Đã khôi phục bản nháp").exists, "Thiếu thông báo đã khôi phục nháp \(why)")
        let cancel = app.buttons["Huỷ"].firstMatch
        XCTAssertTrue(cancel.isHittable, "Nút Huỷ không chạm được"); cancel.tap()
        XCTAssertTrue(nameField().waitForNonExistence(timeout: 10), "Huỷ không đóng form")
        XCTAssertFalse(mainContent().staticTexts[name].firstMatch.exists, "Bản nháp bị ghi vào dữ liệu đã lưu")
    }

    // Tên duy nhất mỗi lần chạy: tên cũ còn trên Simulator không thể làm test pass nhầm.
    func uniqueName() -> String { "Thu Test \(UInt32.random(in: 1000...9999))" }

    // Nhập tên ở "Của tôi", thoát hẳn app, mở lại: dữ liệu phải còn (kho native).
    func testNamePersistsAfterRestart() {
        launchFresh()
        let name = uniqueName()
        enterName(name) // toast chỉ hiện sau khi kho native xác nhận đã ghi (store.commit -> flushStorage)
        app.terminate()
        launchFresh()
        // Tên hiện ở thẻ hồ sơ trang Của tôi (thanh trên cùng không còn nút tài khoản).
        openMe()
        XCTAssertTrue(mainContent().staticTexts[name].firstMatch.waitForExistence(timeout: 15), "Tên không còn sau khi mở lại app")
    }

    // P1.2a: nhập tên, về Home rồi thoát hẳn app ngay, không chờ: tên phải còn nguyên khi mở lại.
    func testNamePersistsAfterBackgroundWithoutWait() {
        launchFresh()
        let name = uniqueName()
        enterName(name)
        XCUIDevice.shared.press(.home)
        let left = XCTNSPredicateExpectation(predicate: NSPredicate(format: "state != %d", XCUIApplication.State.runningForeground.rawValue), object: app)
        XCTAssertEqual(XCTWaiter().wait(for: [left], timeout: 10), .completed, "App không rời tiền cảnh sau khi bấm Home")
        app.terminate()
        launchFresh()
        openMe()
        XCTAssertTrue(mainContent().staticTexts[name].firstMatch.waitForExistence(timeout: 15), "Tên không còn sau khi về nền và thoát app")
    }

    // Xuất sao lưu phải mở Share sheet native (WKWebView không tải được blob).
    func testExportOpensShareSheet() {
        launchFresh()
        tapExport()
        let sheet = app.otherElements["ActivityListView"].firstMatch
        XCTAssertTrue(sheet.waitForExistence(timeout: 15) || app.buttons["Close"].firstMatch.waitForExistence(timeout: 5) || app.navigationBars["UIActivityContentView"].exists, "Share sheet không mở")
    }

    func openSettings() {
        openMe()
        let st = app.links.containing(NSPredicate(format: "label CONTAINS %@", "Kết nối AI, ngôn ngữ")).firstMatch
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

    // Thanh đầu trang cố định (sticky header, `.top` trong src/App.jsx): role="banner" + aria-label
    // "Thanh trên cùng" để XCUITest thấy được (WKWebView không đưa data-testid vào cây accessibility).
    // WebKit iOS nối vai trò vào nhãn ("Thanh trên cùng, banner") nên so khớp phần đầu nhãn.
    static let stickyHeaderLabel = "Thanh trên cùng"
    func stickyHeader() -> XCUIElement {
        app.otherElements.matching(NSPredicate(format: "label BEGINSWITH %@", AppUITests.stickyHeaderLabel)).firstMatch
    }

    // Đáy thật của sticky header, đọc từ khung trong cây accessibility (không đoán số cố định).
    // Không tìm thấy hoặc khung không hợp lệ -> fail rõ ràng (continueAfterFailure = false), không dùng ngưỡng cũ.
    func stickyHeaderMaxY() -> CGFloat {
        let header = stickyHeader()
        if !header.exists { snap("sticky-header-missing-\(Int(Date().timeIntervalSince1970))") }
        XCTAssertTrue(header.exists, "Không tìm thấy sticky header '\(AppUITests.stickyHeaderLabel)' trong cây accessibility")
        let f = header.frame
        let win = app.windows.firstMatch.frame
        let valid = !f.isNull && !f.isEmpty && f.height > 0 && f.maxY > win.minY && f.maxY < win.midY
        XCTAssertTrue(valid, "Khung sticky header không hợp lệ: \(f) (cửa sổ \(win))")
        return f.maxY
    }

    // Phần tử nằm trong vùng an toàn: bấm được, nằm hẳn dưới sticky header ở đỉnh
    // (tránh bấm trúng nền header) và không bị thanh tab cố định ở đáy che (tránh bấm nhầm tab).
    func inSafeArea(_ el: XCUIElement) -> Bool {
        guard el.exists && el.isHittable else { return false }
        let win = app.windows.firstMatch.frame
        let top = stickyHeaderMaxY()
        var bottom = win.maxY * 0.85
        let home = tab("Trang chủ")
        if home.exists && home.frame.minY > win.midY { bottom = min(bottom, home.frame.minY - 8) }
        return el.frame.minY > top && el.frame.maxY < bottom
    }

    // Sticky header phải lộ ra trong cây accessibility với khung hợp lệ (điều kiện cho inSafeArea).
    func testStickyHeaderExposedToAccessibility() {
        launchFresh()
        let header = stickyHeader()
        let found = header.waitForExistence(timeout: 10)
        snap("sticky-header-tree")
        XCTAssertTrue(found, "Sticky header không có trong cây accessibility")
        // Thanh trên cùng tối giản: tìm kiếm đã chuyển vào Khám phá; nút Yêu thích nằm trong header.
        let fav = header.links["Yêu thích"].firstMatch
        XCTAssertTrue(fav.exists, "Thiếu nút Yêu thích trong header")
        XCTAssertGreaterThanOrEqual(stickyHeaderMaxY(), fav.frame.maxY, "Đáy header phải nằm dưới nút Yêu thích")
    }

    // Vuốt nhẹ (lên rồi xuống) tới khi phần tử vào vùng an toàn; tránh lướt quá đà bỏ qua phần tử.
    func scrollTo(_ el: XCUIElement) {
        let win = app.windows.firstMatch
        func drag(_ up: Bool) {
            let a = win.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: up ? 0.7 : 0.4))
            let b = win.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: up ? 0.4 : 0.7))
            a.press(forDuration: 0.05, thenDragTo: b)
        }
        var tries = 0
        while !inSafeArea(el) && tries < 20 { drag(true); tries += 1 }
        tries = 0
        while !inSafeArea(el) && tries < 20 { drag(false); tries += 1 }
    }

    func openMe() {
        let me = tab("Của tôi")
        XCTAssertTrue(me.waitForExistence(timeout: 10), "Thiếu tab Của tôi"); me.tap()
        XCTAssertTrue(mainContent().staticTexts["Của tôi"].firstMatch.waitForExistence(timeout: 10), "Chưa vào trang Của tôi")
    }

    // Văn bản có nhãn CHỨA chuỗi t (matching = chính phần tử; containing sẽ tìm phần tử con và không bao giờ khớp).
    func text(_ t: String) -> XCUIElement {
        app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", t)).firstMatch
    }

    func tapExport() {
        openMe()
        let export = app.buttons["Xuất dữ liệu (JSON)"].firstMatch
        XCTAssertTrue(export.waitForExistence(timeout: 10))
        scrollTo(export)
        XCTAssertTrue(inSafeArea(export), "Nút xuất không vào được vùng bấm an toàn")
        export.tap()
    }

    // Xuất -> "Save to Files" -> Lưu: app chỉ được báo thành công SAU khi lưu xong.
    // Nội dung tệp thật được script host kiểm tra (scripts/ios-p0.sh).
    func testExportSavedToFilesReportsSuccess() {
        launchFresh()
        tapExport()
        let save = app.buttons["Save to Files"].firstMatch.exists ? app.buttons["Save to Files"].firstMatch : app.cells["Save to Files"].firstMatch
        if !save.waitForExistence(timeout: 15) { snap("share-sheet") }
        XCTAssertTrue(save.exists, "Share sheet không có Save to Files")
        XCTAssertFalse(text("Đã lưu hoặc gửi tệp sao lưu").exists, "Báo thành công trước khi lưu")
        save.tap()
        let saveBtn = app.buttons["Save"].firstMatch
        if !saveBtn.waitForExistence(timeout: 15) { snap("files-picker") }
        XCTAssertTrue(saveBtn.exists, "Không thấy nút Save của Files")
        let onPhone = app.buttons["On My iPhone"].firstMatch.exists ? app.buttons["On My iPhone"].firstMatch : app.cells["On My iPhone"].firstMatch
        if onPhone.exists && onPhone.isHittable { onPhone.tap() }
        saveBtn.tap()
        let replace = app.buttons["Replace"].firstMatch
        if replace.waitForExistence(timeout: 4) { replace.tap() }
        let done = text("Đã lưu hoặc gửi tệp sao lưu")
        if !done.waitForExistence(timeout: 20) { snap("export-after-save") }
        XCTAssertTrue(done.exists, "App không báo đã lưu sau khi Lưu vào Tệp")
    }

    // Đóng Share sheet mà không lưu: KHÔNG được báo thành công.
    func testExportCanceledIsNotSuccess() {
        launchFresh()
        tapExport()
        // iOS 26: Share sheet không có nút Close, người dùng huỷ bằng cách chạm ra ngoài sheet.
        let save = app.cells["Save to Files"].firstMatch
        if !save.waitForExistence(timeout: 15) { snap("share-sheet-cancel") }
        XCTAssertTrue(save.exists, "Share sheet không mở")
        let close = app.buttons["Close"].firstMatch
        if close.exists && close.isHittable { close.tap() }
        else { app.windows.firstMatch.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.08)).tap() }
        XCTAssertTrue(save.waitForNonExistence(timeout: 10), "Share sheet không đóng")
        let canceled = text("Đã huỷ. Chưa có bản sao lưu nào được lưu")
        if !canceled.waitForExistence(timeout: 10) { snap("export-after-cancel") }
        XCTAssertTrue(canceled.exists, "Huỷ nhưng app không báo chưa sao lưu")
        XCTAssertFalse(text("Đã lưu hoặc gửi tệp sao lưu").exists, "Huỷ mà vẫn báo thành công")
    }

    // Cần dữ liệu mồi: script host ghi sẵn bản chụp hoàn tác (pc-backup-prev) vào kho native trước khi chạy
    // (scripts/ios-p0.sh). Nếu chưa mồi, test FAIL ở bước đầu chứ không pass rỗng.
    func testWipeRemovesUndoSnapshot() {
        launchFresh()
        openMe()
        let undo = app.buttons["Hoàn tác lần nhập gần nhất"].firstMatch
        if !undo.waitForExistence(timeout: 10) { snap("undo-missing-before") }
        XCTAssertTrue(undo.exists, "Chưa có bản chụp hoàn tác (thiếu dữ liệu mồi)")
        let wipe = app.buttons["Xóa dữ liệu"].firstMatch
        scrollTo(wipe); XCTAssertTrue(inSafeArea(wipe)); wipe.tap()
        let alert = app.alerts.firstMatch
        XCTAssertTrue(alert.waitForExistence(timeout: 10), "Không thấy hộp xác nhận")
        XCTAssertTrue(alert.buttons["Ok"].exists, "Hộp xác nhận không có nút Ok")
        alert.buttons["Ok"].tap()
        // Backup.jsx chỉ điều hướng về "/" sau khi wipeAllData đã chờ kho native ghi xong.
        XCTAssertTrue(app.buttons["Xuất dữ liệu (JSON)"].firstMatch.waitForNonExistence(timeout: 15), "Không rời trang sau khi xoá")
        for _ in 0..<2 { // mở lại app hai lần
            app.terminate(); launchFresh()
            openMe()
            XCTAssertTrue(app.buttons["Xuất dữ liệu (JSON)"].firstMatch.waitForExistence(timeout: 10))
            XCTAssertFalse(undo.exists, "Vẫn hoàn tác được sau khi xoá dữ liệu")
        }
    }

    // Khoá API lưu trong Keychain: còn sau khi thoát hẳn app (khoá giả, không phải khoá thật).
    // Keychain iOS giữ mục sau khi gỡ app, nên test tự ngắt kết nối khoá cũ trước.
    func testApiKeySurvivesRestartViaKeychain() {
        launchFresh()
        openSettings()
        let disconnect = app.buttons["Ngắt kết nối"].firstMatch
        let key = app.secureTextFields.firstMatch
        scrollTo(key)
        if disconnect.exists { disconnect.tap(); XCTAssertTrue(disconnect.waitForNonExistence(timeout: 10), "Ngắt kết nối không xong") }
        if !key.waitForExistence(timeout: 10) { snap("keyfield-missing") }
        XCTAssertTrue(key.exists, "Không thấy ô khoá API"); key.tap()
        key.typeText("TESTKEY-not-real-123")
        XCTAssertTrue(disconnect.waitForExistence(timeout: 5), "Khoá chưa được lưu")
        snap("keychain-before-restart")
        // NỢ KỸ THUẬT: saveAi ghi Keychain không có tín hiệu "đã ghi xong" nào lộ ra giao diện để chờ theo điều kiện.
        sleep(3)
        app.terminate()
        launchFresh()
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
        if disconnect.exists { disconnect.tap(); XCTAssertTrue(disconnect.waitForNonExistence(timeout: 10), "Ngắt kết nối không xong") }
        if !key.waitForExistence(timeout: 10) { snap("keyfield-missing") }
        XCTAssertTrue(key.exists, "Không thấy ô khoá API"); key.tap()
        key.typeText("TESTKEY-not-real-456")
        XCTAssertTrue(disconnect.waitForExistence(timeout: 5), "Khoá chưa được lưu")
        sleep(2) // NỢ KỸ THUẬT: như trên, không có tín hiệu Keychain đã ghi xong.
        // Của tôi -> Thông tin cá nhân -> Xoá toàn bộ dữ liệu trên thiết bị -> Xoá vĩnh viễn
        app.terminate(); launchFresh()
        openMe()
        let profile = app.links.containing(NSPredicate(format: "label CONTAINS %@", "Quản lý hồ sơ")).firstMatch
        scrollTo(profile); XCTAssertTrue(profile.waitForExistence(timeout: 10)); profile.tap()
        let del = app.links["Xoá toàn bộ dữ liệu trên thiết bị"].firstMatch
        scrollTo(del); XCTAssertTrue(del.waitForExistence(timeout: 10)); del.tap()
        let perm = app.buttons["Xoá vĩnh viễn"].firstMatch
        XCTAssertTrue(perm.waitForExistence(timeout: 10)); perm.tap()
        let alert = app.alerts.firstMatch
        if !alert.waitForExistence(timeout: 10) { print("DEBUG-TREE:\n" + app.debugDescription) }
        XCTAssertTrue(alert.exists, "Không thấy hộp xác nhận")
        alert.buttons.element(boundBy: alert.buttons.count - 1).tap() // nút xác nhận (OK) là nút cuối
        // AccountDeletion chỉ điều hướng về "/" sau khi wipe + xoá khoá + flushStorage thành công.
        if !perm.waitForNonExistence(timeout: 15) { snap("perm-delete-stuck") }
        XCTAssertFalse(app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "Chưa xoá được hết dữ liệu")).firstMatch.exists, "Xoá vĩnh viễn báo lỗi bộ nhớ")
        XCTAssertFalse(perm.exists, "Không rời trang sau khi Xoá vĩnh viễn")
        app.terminate(); launchFresh()
        openSettings()
        scrollTo(app.secureTextFields.firstMatch)
        XCTAssertTrue(app.secureTextFields.firstMatch.waitForExistence(timeout: 10))
        XCTAssertFalse(disconnect.exists, "Khoá AI vẫn còn sau khi Xoá vĩnh viễn")
    }

    // Ngân sách (review 2): ô nhập mở bàn phím số thật (inputMode="numeric") và tự chia nhóm chữ số khi gõ.
    func testBudgetUsesNumberPadAndGroupsDigits() {
        launchFresh()
        openMe()
        let setup = app.buttons["Nhập thông tin cưới"].firstMatch
        XCTAssertTrue(setup.waitForExistence(timeout: 10)); setup.tap()
        let field = app.textFields.matching(NSPredicate(format: "label BEGINSWITH %@", "Ngân sách dự kiến")).firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 10), "Thiếu ô Ngân sách dự kiến")
        scrollTo(field); field.tap()
        let kb = app.keyboards.firstMatch
        XCTAssertTrue(kb.waitForExistence(timeout: 10), "Bàn phím chưa mở")
        XCTAssertTrue(kb.keys["1"].exists, "Bàn phím không có phím số")
        XCTAssertFalse(kb.keys["q"].exists, "Ngân sách mở bàn phím chữ, không phải bàn phím số")
        let current = (field.value as? String) ?? ""
        if !current.isEmpty && current != "Vd: 300.000.000" {
            field.coordinate(withNormalizedOffset: CGVector(dx: 0.97, dy: 0.5)).tap()
            field.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: current.count))
        }
        field.typeText("180000000")
        let grouped = NSPredicate(format: "value == %@", "180.000.000")
        XCTAssertEqual(XCTWaiter().wait(for: [XCTNSPredicateExpectation(predicate: grouped, object: field)], timeout: 5), .completed, "Ngân sách không tự chia nhóm: \(field.value ?? "")")
        snap("kb-budget")
        // Dọn: Huỷ để bỏ nháp (nút "Xong" của thanh phụ kiện bàn phím đóng bàn phím trước).
        let done = app.toolbars.buttons.matching(NSPredicate(format: "label IN %@", ["Done", "Xong"])).firstMatch
        if done.exists { done.tap() }
        let cancel = app.buttons["Huỷ"].firstMatch
        scrollTo(cancel); cancel.tap()
    }

    // Lịch hẹn (review 2): gõ nội dung khi bàn phím mở, nút Thêm và gợi ý vẫn nằm trên bàn phím.
    func testScheduleFormAboveKeyboard() {
        launchFresh()
        openMe()
        let link = app.links.containing(NSPredicate(format: "label CONTAINS %@", "Lịch hẹn")).firstMatch
        XCTAssertTrue(link.waitForExistence(timeout: 10)); scrollTo(link); link.tap()
        let field = app.textFields["Nội dung"].firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 10), "Chưa vào trang Lịch hẹn")
        field.tap(); field.typeText("Thu vay")
        let add = app.buttons["Thêm"].firstMatch
        XCTAssertTrue(add.exists, "Thiếu nút Thêm")
        let top = keyboardTopY()
        snap("kb-schedule")
        XCTAssertLessThanOrEqual(add.frame.maxY, top + 1, "Nút Thêm bị bàn phím che (Thêm \(add.frame), mép bàn phím \(top))")
        XCTAssertGreaterThanOrEqual(add.frame.minY, stickyHeaderMaxY() - 1, "Nút Thêm bị sticky header che")
        XCTAssertTrue(text("Nhập nội dung và chọn ngày").exists, "Thiếu gợi ý vì sao chưa Thêm được")
    }

    // Bản nháp "Thông tin cưới": rời trang rồi quay lại, form mở lại đúng nội dung chưa lưu.
    func testInfoDraftSurvivesNavigation() {
        launchFresh()
        let name = uniqueName()
        typeNameDraft(name)
        // Bàn phím iOS che thanh tab (isHittable vẫn báo true): như người dùng, ẩn bàn phím trước khi đổi tab.
        let kb = app.keyboards.firstMatch
        if kb.exists { mainContent().staticTexts["Của tôi"].firstMatch.tap() }
        XCTAssertTrue(kb.waitForNonExistence(timeout: 10), "Bàn phím không ẩn")
        let prep = tab("Chuẩn bị")
        XCTAssertTrue(prep.waitForExistence(timeout: 5), "Không thấy tab Chuẩn bị"); prep.tap()
        XCTAssertTrue(mainContent().staticTexts["Chuẩn bị cưới"].firstMatch.waitForExistence(timeout: 10))
        openMe()
        assertDraftRestoredThenDiscard(name, "sau khi chuyển trang")
    }

    // Bản nháp còn sau khi về nền và thoát hẳn app (không bấm Lưu).
    func testInfoDraftSurvivesTerminate() {
        launchFresh()
        let name = uniqueName()
        typeNameDraft(name)
        XCUIDevice.shared.press(.home)
        let left = XCTNSPredicateExpectation(predicate: NSPredicate(format: "state != %d", XCUIApplication.State.runningForeground.rawValue), object: app)
        XCTAssertEqual(XCTWaiter().wait(for: [left], timeout: 10), .completed, "App không rời tiền cảnh sau khi bấm Home")
        app.terminate()
        launchFresh()
        openMe()
        assertDraftRestoredThenDiscard(name, "sau khi thoát và mở lại app")
    }

    // Ô đánh dấu trong WKWebView lộ ra dạng switch (iOS) hoặc checkBox; giá trị "1" = đã chọn.
    func toggleControl(_ label: String) -> XCUIElement {
        let types = [XCUIElement.ElementType.switch.rawValue, XCUIElement.ElementType.checkBox.rawValue]
        return app.descendants(matching: .any).matching(NSPredicate(format: "label == %@ AND elementType IN %@", label, types)).firstMatch
    }
    func isOn(_ el: XCUIElement) -> Bool { ["1", "true"].contains("\(el.value ?? "")") }
    func waitOn(_ el: XCUIElement, _ on: Bool) -> Bool {
        let p = NSPredicate { _, _ in el.exists && self.isOn(el) == on }
        return XCTWaiter().wait(for: [XCTNSPredicateExpectation(predicate: p, object: nil)], timeout: 10) == .completed
    }

    // Đánh dấu xong một việc ở Chuẩn bị: lưu lại sau khi thoát app; bỏ đánh dấu để trả Simulator về như cũ.
    func testPrepTaskCompletePersists() {
        launchFresh()
        tab("Chuẩn bị").tap()
        XCTAssertTrue(mainContent().staticTexts["Chuẩn bị cưới"].firstMatch.waitForExistence(timeout: 10))
        let types = [XCUIElement.ElementType.switch.rawValue, XCUIElement.ElementType.checkBox.rawValue]
        // Bỏ các nút bật/tắt aria-pressed (ngày trên lịch "d/m…", chip xem/lọc) mà WKWebView cũng lộ ra dạng switch.
        let chips = ["Ngày đã chọn", "Tất cả việc riêng", "Chưa xong", "Đã xong", "Tất cả"]
        let all = mainContent().descendants(matching: .any).matching(NSPredicate(format: "elementType IN %@ AND NOT (label MATCHES %@) AND NOT (label IN %@)", types, "^[0-9]+/[0-9]+.*", chips))
        XCTAssertTrue(all.firstMatch.waitForExistence(timeout: 10), "Không thấy việc nào để đánh dấu")
        guard let task = all.allElementsBoundByIndex.first(where: { !isOn($0) && !$0.label.isEmpty }) else {
            return XCTFail("Mọi việc đã xong, không còn việc để kiểm")
        }
        let label = task.label
        scrollTo(task); XCTAssertTrue(inSafeArea(task), "Việc '\(label)' không vào vùng bấm an toàn")
        task.tap()
        XCTAssertTrue(waitOn(toggleControl(label), true), "Việc '\(label)' không được đánh dấu xong")
        XCUIDevice.shared.press(.home)
        let left = XCTNSPredicateExpectation(predicate: NSPredicate(format: "state != %d", XCUIApplication.State.runningForeground.rawValue), object: app)
        XCTAssertEqual(XCTWaiter().wait(for: [left], timeout: 10), .completed)
        app.terminate(); launchFresh()
        tab("Chuẩn bị").tap()
        let again = toggleControl(label)
        XCTAssertTrue(again.waitForExistence(timeout: 10), "Không thấy lại việc '\(label)'")
        XCTAssertTrue(isOn(again), "Việc '\(label)' mất trạng thái xong sau khi mở lại app")
        scrollTo(again); again.tap()
        XCTAssertTrue(waitOn(again, false), "Không bỏ đánh dấu được việc '\(label)'")
    }

    // Khách mời: thêm, xác nhận tham dự, còn sau khi thoát app; sau đó xoá khách thử.
    func testGuestRsvpPersists() {
        launchFresh()
        openMe()
        let guests = app.links.containing(NSPredicate(format: "label CONTAINS %@", "Khách hai nhà")).firstMatch
        XCTAssertTrue(guests.waitForExistence(timeout: 10)); scrollTo(guests); guests.tap()
        let field = app.textFields["Tên khách mời"].firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 10), "Chưa vào trang Danh sách khách")
        let guest = "Khach Test \(UInt32.random(in: 1000...9999))"
        field.tap(); field.typeText(guest)
        let add = app.buttons["Thêm"].firstMatch
        XCTAssertTrue(add.isHittable, "Nút Thêm khách bị che"); add.tap()
        let rsvp = toggleControl("Xác nhận " + guest)
        XCTAssertTrue(rsvp.waitForExistence(timeout: 10), "Khách mới không hiện trong danh sách")
        XCTAssertFalse(isOn(rsvp), "Khách mới đã bị đánh dấu xác nhận sẵn")
        if app.keyboards.firstMatch.exists { mainContent().staticTexts["Danh sách khách"].firstMatch.tap() }
        scrollTo(rsvp); rsvp.tap()
        XCTAssertTrue(waitOn(rsvp, true), "Không xác nhận tham dự được")
        app.terminate(); launchFresh()
        openMe()
        XCTAssertTrue(guests.waitForExistence(timeout: 10)); scrollTo(guests); guests.tap()
        let again = toggleControl("Xác nhận " + guest)
        XCTAssertTrue(again.waitForExistence(timeout: 10), "Khách mất sau khi mở lại app")
        XCTAssertTrue(isOn(again), "Xác nhận tham dự mất sau khi mở lại app")
        let del = app.buttons["Xoá " + guest].firstMatch
        scrollTo(del); del.tap()
        XCTAssertTrue(again.waitForNonExistence(timeout: 10), "Không xoá được khách thử")
    }

    // MARK: - Demo trên Simulator (mục H của APP_COMPLETION_REPORT): xoay màn hình, status bar, rung.

    // Thanh trạng thái lấy từ SpringBoard; nếu iOS không đưa ra thì dùng chiều cao mặc định theo loại máy.
    func statusBarBottom(_ fallback: CGFloat) -> CGFloat {
        let sb = XCUIApplication(bundleIdentifier: "com.apple.springboard").statusBars.firstMatch
        return sb.exists && sb.frame.height > 0 ? sb.frame.maxY : fallback
    }

    // iPhone chỉ hỗ trợ dọc (Info.plist): xoay máy sang ngang thì cửa sổ app vẫn phải dọc.
    // Chờ ngược (inverted): fail nếu trong 3 giây cửa sổ chuyển sang ngang.
    func testIPhoneStaysPortraitWhenRotated() throws {
        guard UIDevice.current.userInterfaceIdiom == .phone else { throw XCTSkip("Chỉ áp dụng cho iPhone") }
        launchFresh()
        XCUIDevice.shared.orientation = .landscapeLeft
        defer { XCUIDevice.shared.orientation = .portrait }
        let win = app.windows.firstMatch
        let turned = expectation(for: NSPredicate { _, _ in win.frame.width > win.frame.height }, evaluatedWith: nil)
        turned.isInverted = true
        wait(for: [turned], timeout: 3)
        snap("iphone-rotated-left")
        XCTAssertLessThan(win.frame.width, win.frame.height, "Cửa sổ app xoay ngang trên iPhone: \(win.frame)")
        XCTAssertTrue(tabBar().exists, "Mất thanh điều hướng sau khi xoay")
    }

    // iPad: đủ bốn hướng; ở mỗi hướng nội dung thanh trên cùng không nằm dưới thanh trạng thái.
    func testIPadAllOrientationsClearStatusBar() throws {
        guard UIDevice.current.userInterfaceIdiom == .pad else { throw XCTSkip("Chỉ áp dụng cho iPad") }
        launchFresh()
        defer { XCUIDevice.shared.orientation = .portrait }
        let win = app.windows.firstMatch
        let cases: [(UIDeviceOrientation, String, Bool)] = [(.portrait, "portrait", false), (.landscapeLeft, "landscape-left", true), (.portraitUpsideDown, "portrait-upside-down", false), (.landscapeRight, "landscape-right", true)]
        for (o, name, wide) in cases {
            XCUIDevice.shared.orientation = o
            let shaped = expectation(for: NSPredicate { _, _ in (win.frame.width > win.frame.height) == wide }, evaluatedWith: nil)
            wait(for: [shaped], timeout: 10)
            let top = landmark("Thanh trên cùng")
            XCTAssertTrue(top.waitForExistence(timeout: 10), "Thiếu thanh trên cùng (\(name))")
            let first = top.descendants(matching: .any).matching(NSPredicate(format: "elementType IN %@", [XCUIElement.ElementType.staticText.rawValue, XCUIElement.ElementType.button.rawValue, XCUIElement.ElementType.link.rawValue])).firstMatch
            XCTAssertTrue(first.waitForExistence(timeout: 5), "Thanh trên cùng không có nội dung (\(name))")
            let bar = statusBarBottom(24)
            snap("ipad-\(name)")
            XCTAssertGreaterThanOrEqual(first.frame.minY, bar, "\(name): nội dung thanh trên cùng nằm dưới thanh trạng thái (y=\(first.frame.minY), thanh=\(bar))")
        }
    }

    // Chụp từng tab chính để xem chữ trên thanh trạng thái có đọc được không; ảnh do người/agent xem.
    func testCaptureMainTabsForStatusBarReview() {
        launchFresh()
        for (t, heading) in [("Trang chủ", nil), ("Chuẩn bị", "Chuẩn bị cưới"), ("Khám phá", "Khám phá"), ("Hỏi Hoa", nil), ("Của tôi", "Của tôi")] as [(String, String?)] {
            let el = tab(t)
            XCTAssertTrue(el.waitForExistence(timeout: 10), "Thiếu tab \(t)")
            el.tap()
            if let h = heading { XCTAssertTrue(mainContent().staticTexts[h].firstMatch.waitForExistence(timeout: 10), "Không thấy trang \(h)") }
            snap("statusbar-\(t)")
        }
    }

    // Rung: script khởi động app bằng `simctl launch --stdout` (để bắt log "To Native -> Haptics"), test chỉ gắn vào
    // app đang chạy (activate, không khởi động lại), đánh dấu xong một việc ở Chuẩn bị rồi bỏ đánh dấu.
    // Script đếm số lệnh Haptics trong stdout. Chạy riêng, chỉ khi HAPTICS_DEMO=1.
    func testHapticsDemoTickPrepTask() throws {
        guard ProcessInfo.processInfo.environment["HAPTICS_DEMO"] == "1" else { throw XCTSkip("Chỉ chạy trong demo rung (HAPTICS_DEMO=1)") }
        app.activate()
        XCTAssertTrue(tabBar().waitForExistence(timeout: 20), "App chưa sẵn sàng")
        tab("Chuẩn bị").tap()
        XCTAssertTrue(mainContent().staticTexts["Chuẩn bị cưới"].firstMatch.waitForExistence(timeout: 10))
        let types = [XCUIElement.ElementType.switch.rawValue, XCUIElement.ElementType.checkBox.rawValue]
        let chips = ["Ngày đã chọn", "Tất cả việc riêng", "Chưa xong", "Đã xong", "Tất cả"]
        let all = mainContent().descendants(matching: .any).matching(NSPredicate(format: "elementType IN %@ AND NOT (label MATCHES %@) AND NOT (label IN %@)", types, "^[0-9]+/[0-9]+.*", chips))
        XCTAssertTrue(all.firstMatch.waitForExistence(timeout: 10), "Không thấy việc nào để đánh dấu")
        guard let task = all.allElementsBoundByIndex.first(where: { !isOn($0) && !$0.label.isEmpty }) else { return XCTFail("Không còn việc chưa xong") }
        let label = task.label
        scrollTo(task); XCTAssertTrue(inSafeArea(task), "Việc '\(label)' không vào vùng bấm an toàn")
        task.tap()
        XCTAssertTrue(waitOn(toggleControl(label), true), "Không đánh dấu xong được")
        let again = toggleControl(label)
        scrollTo(again); again.tap()
        XCTAssertTrue(waitOn(toggleControl(label), false), "Không bỏ đánh dấu được")
    }
}
