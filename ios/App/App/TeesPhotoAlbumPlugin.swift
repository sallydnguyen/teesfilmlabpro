import Foundation
import Photos
import Capacitor

@objc(TeesPhotoAlbumPlugin)
public class TeesPhotoAlbumPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TeesPhotoAlbumPlugin"
    public let jsName = "TeesPhotoAlbum"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "saveToAlbum", returnType: CAPPluginReturnPromise)]

    @objc func saveToAlbum(_ call: CAPPluginCall) {
        guard let base64 = call.getString("base64"),
              let imageData = Data(base64Encoded: base64, options: .ignoreUnknownCharacters) else {
            call.reject("Invalid image data")
            return
        }
        let albumName = call.getString("albumName") ?? "Tee's Lab Pro"
        let rawFilename = call.getString("filename") ?? "tees-lab-\(Int(Date().timeIntervalSince1970)).jpg"
        let safeFilename = (rawFilename as NSString).lastPathComponent
        PHPhotoLibrary.requestAuthorization(for: .readWrite) { status in
            guard status == .authorized || status == .limited else {
                call.reject("Photos permission is required to save into the Tee's Lab Pro album")
                return
            }
            let fileURL = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + "_" + safeFilename)
            do { try imageData.write(to: fileURL, options: .atomic) }
            catch { call.reject("Could not prepare the photo: \(error.localizedDescription)"); return }
            let options = PHFetchOptions()
            options.predicate = NSPredicate(format: "title = %@", albumName)
            let album = PHAssetCollection.fetchAssetCollections(with: .album, subtype: .albumRegular, options: options).firstObject
            PHPhotoLibrary.shared().performChanges({
                let asset = PHAssetCreationRequest.forAsset()
                asset.addResource(with: .photo, fileURL: fileURL, options: nil)
                guard let placeholder = asset.placeholderForCreatedAsset else { return }
                if let album {
                    PHAssetCollectionChangeRequest(for: album)?.addAssets([placeholder] as NSFastEnumeration)
                } else {
                    PHAssetCollectionChangeRequest.creationRequestForAssetCollection(withTitle: albumName).addAssets([placeholder] as NSFastEnumeration)
                }
            }) { success, error in
                try? FileManager.default.removeItem(at: fileURL)
                if success { call.resolve(["saved": true, "albumName": albumName]) }
                else { call.reject(error?.localizedDescription ?? "Could not save photo to album") }
            }
        }
    }
}
