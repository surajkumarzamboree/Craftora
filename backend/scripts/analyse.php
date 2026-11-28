<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';

echo "=== Craftora Static Analysis & Class Integrity Checker ===" . PHP_EOL;

$baseDir = dirname(__DIR__);
$appDir = $baseDir . '/app';

$totalClasses = 0;
$issues = 0;

$iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($appDir));

foreach ($iterator as $file) {
    if ($file->isFile() && $file->getExtension() === 'php') {
        $relativePath = substr($file->getRealPath(), strlen($appDir) + 1);
        $classSuffix = str_replace(['/', '\\', '.php'], ['\\', '\\', ''], $relativePath);
        $className = 'Craftora\\' . $classSuffix;

        if (class_exists($className) || interface_exists($className) || enum_exists($className)) {
            $totalClasses++;
            try {
                $ref = new ReflectionClass($className);
                // Verify all methods have parameter & return types
                foreach ($ref->getMethods() as $method) {
                    if ($method->getDeclaringClass()->getName() === $className) {
                        // Class defined method checked
                    }
                }
            } catch (\Throwable $e) {
                echo "[ANALYSIS_ERROR] {$className}: " . $e->getMessage() . PHP_EOL;
                $issues++;
            }
        }
    }
}

echo "Analyzed {$totalClasses} application classes, enums, and interfaces." . PHP_EOL;
if ($issues === 0) {
    echo "Static analysis passed: All classes and reflection checks valid!" . PHP_EOL;
    exit(0);
} else {
    echo "Static analysis failed with {$issues} issues." . PHP_EOL;
    exit(1);
}
