<?php

declare(strict_types=1);

namespace Craftora\Services;

use Craftora\Core\Config;
use Craftora\Exceptions\AppException;
use Craftora\Exceptions\ValidationException;

class UploadService
{
    private string $storageBasePath;
    private int $maxSizeBytes;
    private array $allowedMimeTypes;

    public function __construct()
    {
        $this->storageBasePath = (string) Config::get('uploads.base_path', dirname(__DIR__, 2) . '/storage/uploads');
        $maxSizeMb = (int) Config::get('uploads.max_size_mb', 5);
        $this->maxSizeBytes = $maxSizeMb * 1024 * 1024;
        $this->allowedMimeTypes = (array) Config::get('uploads.allowed_types', ['image/jpeg', 'image/png', 'image/webp']);
    }

    public function storeImage(array $file, string $subfolder = 'products'): array
    {
        // 1. Upload error check
        $error = $file['error'] ?? UPLOAD_ERR_NO_FILE;
        if ($error !== UPLOAD_ERR_OK) {
            throw new AppException($this->getUploadErrorMessage($error), 'UPLOAD_ERROR', 400);
        }

        // 2. File size validation
        $size = (int) ($file['size'] ?? 0);
        if ($size <= 0 || $size > $this->maxSizeBytes) {
            $maxMb = round($this->maxSizeBytes / 1024 / 1024, 1);
            throw new ValidationException(['image' => ["Image file size must not exceed {$maxMb}MB."]]);
        }

        $tmpPath = $file['tmp_name'] ?? '';
        if (!is_uploaded_file($tmpPath) && !file_exists($tmpPath)) {
            throw new AppException('Invalid uploaded file source.', 'UPLOAD_INVALID', 400);
        }

        // 3. MIME type inspection using finfo
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $detectedMime = finfo_file($finfo, $tmpPath);
        finfo_close($finfo);

        if (!in_array($detectedMime, $this->allowedMimeTypes, true)) {
            throw new ValidationException(['image' => ['Allowed image formats are JPEG, PNG, and WebP.']]);
        }

        // 4. Dimensions & pixel-bomb validation via getimagesize()
        $imageInfo = @getimagesize($tmpPath);
        if ($imageInfo === false) {
            throw new ValidationException(['image' => ['The uploaded file is not a valid image.']]);
        }

        [$width, $height] = $imageInfo;
        if ($width <= 0 || $height <= 0 || $width > 4096 || $height > 4096) {
            throw new ValidationException(['image' => ['Image dimensions must be between 1x1 and 4096x4096 pixels.']]);
        }

        // 5. Sanitize subfolder and target directory
        $safeSubfolder = preg_replace('/[^a-zA-Z0-9_-]/', '', $subfolder);
        $targetDir = $this->storageBasePath . '/' . $safeSubfolder;
        if (!is_dir($targetDir)) {
            @mkdir($targetDir, 0755, true);
        }

        // 6. Generate secure random filename
        $extension = match ($detectedMime) {
            'image/png' => 'png',
            'image/webp' => 'webp',
            default => 'jpg',
        };
        $randomName = bin2hex(random_bytes(16)) . '.' . $extension;
        $destPath = $targetDir . '/' . $randomName;

        // 7. Re-encode image via GD to strip malicious payload/metadata
        $reEncoded = $this->reEncodeImage($tmpPath, $detectedMime, $destPath);
        if (!$reEncoded) {
            // Fallback to safe move
            if (!move_uploaded_file($tmpPath, $destPath) && !copy($tmpPath, $destPath)) {
                throw new AppException('Failed to persist uploaded image.', 'UPLOAD_PERSIST_FAILED', 500);
            }
        }

        $relativePath = $safeSubfolder . '/' . $randomName;
        $urlPrefix = (string) Config::get('uploads.public_url_prefix', '/api/v1/media');
        $publicUrl = $urlPrefix . '/' . $relativePath;

        return [
            'storage_path' => $relativePath,
            'url' => $publicUrl,
            'width' => $width,
            'height' => $height,
            'mime' => $detectedMime,
            'size' => filesize($destPath) ?: $size,
        ];
    }

    private function reEncodeImage(string $srcPath, string $mime, string $destPath): bool
    {
        if (!extension_loaded('gd')) {
            return false;
        }

        $image = match ($mime) {
            'image/jpeg' => @imagecreatefromjpeg($srcPath),
            'image/png' => @imagecreatefrompng($srcPath),
            'image/webp' => @imagecreatefromwebp($srcPath),
            default => null,
        };

        if (!$image) {
            return false;
        }

        // Preserve alpha transparency for PNG and WebP
        if ($mime === 'image/png' || $mime === 'image/webp') {
            imagealphablending($image, false);
            imagesavealpha($image, true);
        }

        $saved = match ($mime) {
            'image/jpeg' => imagejpeg($image, $destPath, 90),
            'image/png' => imagepng($image, $destPath, 8),
            'image/webp' => imagewebp($image, $destPath, 90),
            default => false,
        };

        imagedestroy($image);
        return $saved;
    }

    public function deleteFile(string $relativePath): bool
    {
        // Directory traversal protection
        $normalized = str_replace(['..', '\\'], ['', '/'], $relativePath);
        $fullPath = $this->storageBasePath . '/' . ltrim($normalized, '/');

        if (file_exists($fullPath) && is_file($fullPath)) {
            return @unlink($fullPath);
        }
        return false;
    }

    private function getUploadErrorMessage(int $code): string
    {
        return match ($code) {
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Uploaded file exceeds server size limits.',
            UPLOAD_ERR_PARTIAL => 'File upload was only partially completed.',
            UPLOAD_ERR_NO_FILE => 'No file was uploaded.',
            UPLOAD_ERR_NO_TMP_DIR => 'Missing temporary folder on server.',
            UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk.',
            UPLOAD_ERR_EXTENSION => 'A PHP extension blocked the file upload.',
            default => 'Unknown upload error occurred.',
        };
    }
}
