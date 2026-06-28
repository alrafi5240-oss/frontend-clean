import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// @vitejs/plugin-react enables the automatic JSX runtime, so components
// don't need to import React explicitly. Without this config, Vite's
// default esbuild transform emits React.createElement and crashes at runtime.
export default defineConfig({
  plugins: [react()],
})
