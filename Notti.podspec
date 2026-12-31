require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

Pod::Spec.new do |s|
  s.name         = "Notti"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]

  s.platforms    = { :ios => min_ios_version_supported }
  s.source       = { :git => "https://github.com/zeeplabs/zeep-notti-react-native.git", :tag => "v#{s.version}" }

  s.swift_version = "5.9"
  s.default_subspec = "Core"

  # The default subspec: the Turbo Module itself, linked into the main app
  # target via autolinking exactly as before this split. Kept as its own
  # subspec (rather than the root spec) so `default_subspec` can steer plain
  # `pod 'Notti'` installs here while `NotificationServiceExtension` stays
  # opt-in — see docs/adr/002-....md.
  s.subspec "Core" do |core|
    core.source_files = "ios/**/*.{h,m,mm,swift,cpp}"
    core.exclude_files = ["ios/Tests/**/*", "ios/NotificationServiceExtension/**/*"]
    core.private_header_files = "ios/**/*.h"
    # The engine lives in the native SDK (NSDK-01); the pod only adapts it to the Turbo Module.
    core.dependency "NottiSDK", "~> 0.2.0"
    install_modules_dependencies(core)
  end

  # Rich-push attachment helper for a consumer's own Notification Service
  # Extension target. Deliberately has NO dependency on React/TurboModule —
  # an NSE is a separate sandboxed process that never runs the RN runtime.
  # Consumers add this in its own Podfile target, never alongside the app's
  # main target. See docs/adr/002-....md.
  s.subspec "NotificationServiceExtension" do |nse|
    # Alias of the native SDK's extension pod: `import Notti` keeps working in an NSE target (NSDK-13).
    nse.source_files = "ios/NotificationServiceExtension/NottiSDKExtensionReexport.swift"
    nse.dependency "NottiSDKExtension", "~> 0.2.0"
  end
end
