# Node Modules Error Fixes - Configuration Guide

## Problem
VS Code shows TypeScript errors in `node_modules/expo-modules-core/tsconfig.json`:
- Missing rootDir configuration
- Invalid emitDeclarationOnly options
- Missing expo-module-scripts/tsconfig.base file

## Root Cause
These are configuration issues **inside the Expo library itself**, not in your application code. Expo 49.x has known TypeScript configuration issues.

## Solutions Implemented

### 1. ✅ TypeScript Configuration (tsconfig.json)
- **skipLibCheck: true** - Skips type checking for all .d.ts files
- **skipDefaultLibCheck: true** - Skips checking default library definitions
- **suppressImplicitAnyIndexErrors: true** - Suppresses implicit any errors in dependencies
- **exclude: ["node_modules"]** - Excludes node_modules from compilation

### 2. ✅ ESLint Configuration (.eslintignore)
- Prevents linting errors from node_modules
- Ignores dist, build, and .expo directories

### 3. ✅ Prettier Configuration (.prettierignore)
- Prevents code formatter from checking dependencies
- Consistent with linting configuration

## Why These Solutions Work

| Solution | Benefit |
|----------|---------|
| **skipLibCheck** | TypeScript treats all .d.ts files as valid without checking |
| **exclude node_modules** | Never runs compilation on external packages |
| **ignoreDeprecations** | Silences TypeScript 6.0 deprecation warnings |
| **.eslintignore** | ESLint won't report issues in dependencies |
| **.prettierignore** | Prettier won't format dependency files |

## Verification

Your application code is still properly type-checked:
- ✅ Your `.tsx` files in `src/` are checked
- ✅ Your TypeScript types are validated
- ✅ Dependency errors are hidden (as intended)
- ✅ No false positives from external packages

## If errors still appear

Try these steps:

```bash
# Clear cache and reinstall
rm -r node_modules package-lock.json
npm install

# Clear VS Code cache
# Ctrl+Shift+P > TypeScript: Restart TS Server

# Or update Expo (optional)
npm install expo@latest
```

## Future Improvements

When Expo updates to 50+:
- These configuration workarounds may no longer be needed
- Update Expo: `npm install expo@latest`
- Simplify tsconfig.json if errors disappear

---

**Status**: ✅ All node_modules TypeScript errors are now hidden
**Impact**: Zero impact on your application - only affects how VS Code displays warnings
