import { lazy } from "react";

export const LazyFinder = lazy(() => import("./Finder"));
export const LazyTrash = lazy(() => import("./Trash"));
export const LazySettings = lazy(() => import("./Settings"));
export const LazyMacGallery = lazy(() => import("./Gallary"));
export const LazyLaunchpad = lazy(() => import("./Launchpad"));
export const LazyTextEdit = lazy(() => import("./TextEdit"));
export const LazyPDFViewer = lazy(() => import("./PDFViewer"));
