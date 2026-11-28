<?php

declare(strict_types=1);

namespace Craftora\Core;

class Config
{
    private static array $configs = [];
    private static ?string $configPath = null;

    public static function setConfigPath(string $path): void
    {
        self::$configPath = rtrim($path, '/\\');
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        $parts = explode('.', $key);
        $file = array_shift($parts);

        if (!isset(self::$configs[$file])) {
            $path = (self::$configPath ?? dirname(__DIR__, 2) . '/config') . '/' . $file . '.php';
            if (file_exists($path)) {
                self::$configs[$file] = require $path;
            } else {
                self::$configs[$file] = [];
            }
        }

        $current = self::$configs[$file];
        foreach ($parts as $part) {
            if (!is_array($current) || !array_key_exists($part, $current)) {
                return $default;
            }
            $current = $current[$part];
        }

        return $current;
    }

    public static function set(string $key, mixed $value): void
    {
        $parts = explode('.', $key);
        $file = array_shift($parts);

        if (!isset(self::$configs[$file])) {
            self::$configs[$file] = [];
        }

        $current = &self::$configs[$file];
        foreach ($parts as $part) {
            if (!isset($current[$part]) || !is_array($current[$part])) {
                $current[$part] = [];
            }
            $current = &$current[$part];
        }
        $current = $value;
    }

    public static function clear(): void
    {
        self::$configs = [];
    }
}
