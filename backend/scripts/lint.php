<?php

declare(strict_types=1);

echo "=== Craftora PHP Syntax & Code Standards Linter ===" . PHP_EOL;

$baseDir = dirname(__DIR__);
$targetDirs = ['app', 'bootstrap', 'config', 'routes', 'scripts', 'tests', 'public'];

$totalFiles = 0;
$errors = 0;

foreach ($targetDirs as $dir) {
    $path = $baseDir . '/' . $dir;
    if (!is_dir($path)) continue;

    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($path));
    foreach ($iterator as $file) {
        if ($file->isFile() && $file->getExtension() === 'php') {
            $totalFiles++;
            $filePath = $file->getRealPath();

            $output = [];
            $returnCode = 0;
            exec("php -l \"{$filePath}\"", $output, $returnCode);

            if ($returnCode !== 0) {
                echo "[FAIL] " . $filePath . PHP_EOL;
                echo implode(PHP_EOL, $output) . PHP_EOL;
                $errors++;
            }
        }
    }
}

echo PHP_EOL . "Linted {$totalFiles} PHP files. Errors found: {$errors}." . PHP_EOL;
exit($errors === 0 ? 0 : 1);
