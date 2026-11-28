<?php

declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

use Craftora\Tests\TestCase;

echo "========================================================" . PHP_EOL;
echo "  CRAFTORA AUTOMATED TEST SUITE RUNNER" . PHP_EOL;
echo "========================================================" . PHP_EOL . PHP_EOL;

$dirs = [
    'Unit' => __DIR__ . '/Unit',
    'Feature' => __DIR__ . '/Feature',
    'Integration' => __DIR__ . '/Integration',
];

$totalTests = 0;
$passed = 0;
$failed = 0;
$skipped = 0;
$failures = [];

$startTime = microtime(true);

foreach ($dirs as $suiteName => $dir) {
    if (!is_dir($dir)) continue;

    $files = glob($dir . '/*Test.php');
    if (empty($files)) continue;

    echo "--- Running {$suiteName} Tests ---" . PHP_EOL;

    foreach ($files as $file) {
        $className = 'Craftora\\Tests\\' . $suiteName . '\\' . basename($file, '.php');
        if (!class_exists($className)) {
            require_once $file;
        }

        if (!class_exists($className)) {
            continue;
        }

        $ref = new ReflectionClass($className);
        if ($ref->isAbstract()) continue;

        $methods = $ref->getMethods(ReflectionMethod::IS_PUBLIC);

        foreach ($methods as $method) {
            $mName = $method->getName();
            if (!str_starts_with($mName, 'test')) continue;

            $totalTests++;
            $testObj = new $className();

            try {
                // Call setUp if present
                $setupMethod = $ref->getMethod('setUp');
                $setupMethod->setAccessible(true);
                $setupMethod->invoke($testObj);

                // Run test
                $method->invoke($testObj);

                // Call tearDown if present
                $tearDownMethod = $ref->getMethod('tearDown');
                $tearDownMethod->setAccessible(true);
                $tearDownMethod->invoke($testObj);

                $passed++;
                echo "  [PASS] {$className}::{$mName}" . PHP_EOL;
            } catch (\Throwable $e) {
                $failed++;
                echo "  [FAIL] {$className}::{$mName}" . PHP_EOL;
                $failures[] = [
                    'test' => "{$className}::{$mName}",
                    'message' => $e->getMessage(),
                    'trace' => $e->getFile() . ':' . $e->getLine(),
                ];
            }
        }
    }
    echo PHP_EOL;
}

$elapsed = round(microtime(true) - $startTime, 3);

echo "========================================================" . PHP_EOL;
echo sprintf("  Total Tests: %d | Passed: %d | Failed: %d | Time: %ss\n", $totalTests, $passed, $failed, $elapsed);
echo "========================================================" . PHP_EOL;

if (!empty($failures)) {
    echo PHP_EOL . "FAILURES:" . PHP_EOL;
    foreach ($failures as $f) {
        echo "  - " . $f['test'] . PHP_EOL;
        echo "    " . $f['message'] . " in " . $f['trace'] . PHP_EOL;
    }
    exit(1);
}

exit(0);
