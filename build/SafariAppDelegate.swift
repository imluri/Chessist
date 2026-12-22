import Cocoa
import SafariServices

@main
class AppDelegate: NSObject, NSApplicationDelegate {
    func applicationDidFinishLaunching(_ notification: Notification) {
        SFSafariExtensionManager.getStateOfSafariExtension(withIdentifier: extensionBundleIdentifier) { state, _ in
            DispatchQueue.main.async {
                if state?.isEnabled == true {
                    NSApp.terminate(nil)
                    return
                }
                SFSafariApplication.showPreferencesForExtension(withIdentifier: extensionBundleIdentifier) { error in
                    DispatchQueue.main.async {
                        if let error = error {
                            let alert = NSAlert()
                            alert.messageText = "Enable Chessist in Safari Settings → Extensions"
                            alert.informativeText = "For a locally signed build, first allow unsigned extensions in Safari developer settings.\n\n" + error.localizedDescription
                            alert.runModal()
                        }
                        NSApp.terminate(nil)
                    }
                }
            }
        }
    }
}
