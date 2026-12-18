package com.teeslab.film;

import android.Manifest;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.OutputStream;
import java.util.Locale;

@CapacitorPlugin(name = "TeesPhotoAlbum", permissions = {
    @Permission(alias = "storage", strings = { Manifest.permission.WRITE_EXTERNAL_STORAGE })
})
public class TeesPhotoAlbumPlugin extends Plugin {
    @PluginMethod
    public void saveToAlbum(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q && getPermissionState("storage") != PermissionState.GRANTED) {
            requestPermissionForAlias("storage", call, "storagePermissionCallback");
            return;
        }
        saveImage(call);
    }

    @PermissionCallback
    private void storagePermissionCallback(PluginCall call) {
        if (getPermissionState("storage") == PermissionState.GRANTED) saveImage(call);
        else call.reject("Storage permission is required to save the photo.");
    }

    private void saveImage(PluginCall call) {
        String base64 = call.getString("base64");
        if (base64 == null || base64.isEmpty()) {
            call.reject("Image data is empty.");
            return;
        }
        String filename = call.getString("filename", "tees-lab-pro.jpg");
        filename = filename.replaceAll("[\\\\/:*?\"<>|]", "_");
        if (!filename.toLowerCase(Locale.ROOT).endsWith(".jpg")) filename += ".jpg";
        String album = call.getString("albumName", "Tee's Lab Pro");
        byte[] bytes;
        try { bytes = Base64.decode(base64, Base64.DEFAULT); }
        catch (IllegalArgumentException error) { call.reject("Invalid image data."); return; }

        ContentValues values = new ContentValues();
        values.put(MediaStore.Images.Media.DISPLAY_NAME, filename);
        values.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/" + album);
            values.put(MediaStore.Images.Media.IS_PENDING, 1);
        }
        Uri collection = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
            ? MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
            : MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
        Uri imageUri = getContext().getContentResolver().insert(collection, values);
        if (imageUri == null) { call.reject("Could not create photo in the device library."); return; }
        try (OutputStream output = getContext().getContentResolver().openOutputStream(imageUri)) {
            if (output == null) throw new IllegalStateException("Could not open photo output.");
            output.write(bytes);
            output.flush();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues ready = new ContentValues(); ready.put(MediaStore.Images.Media.IS_PENDING, 0);
                getContext().getContentResolver().update(imageUri, ready, null, null);
            }
            JSObject result = new JSObject(); result.put("saved", true); result.put("albumName", album);
            call.resolve(result);
        } catch (Exception error) {
            getContext().getContentResolver().delete(imageUri, null, null);
            call.reject("Could not save photo: " + error.getMessage());
        }
    }
}
