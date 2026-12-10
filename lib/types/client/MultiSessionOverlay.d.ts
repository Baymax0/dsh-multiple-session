/** 旧版外壳载体：把多窗口控制台渲染成整帧叠加层。 */
import React from 'react';
import type { MultiSessionOpenState } from './MultiSessionNav.tsx';
import { type MultiSessionPageProps } from './MultiSessionPage.tsx';
/** Official overlay registration props. */
export interface MultiSessionOverlayProps extends MultiSessionPageProps {
    readonly close: () => void;
    readonly openState: MultiSessionOpenState;
}
/** Render the page above the official three-column frame while open. */
export declare function MultiSessionOverlay({ close, openState, ...page }: MultiSessionOverlayProps): React.JSX.Element | null;
