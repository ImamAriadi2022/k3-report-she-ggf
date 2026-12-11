declare module '*.jsx' {
  import type { ComponentType, SVGProps } from 'react';

  export const SidebarPineappleIllustration: ComponentType<SVGProps<SVGSVGElement>>;
  export const MainWatermarkPattern: ComponentType<SVGProps<SVGSVGElement> & { className?: string }>;
}
