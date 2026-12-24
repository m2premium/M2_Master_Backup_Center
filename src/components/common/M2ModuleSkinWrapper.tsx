// src/components/common/M2ModuleSkinWrapper.tsx
// =========================================================================
// M2 MODULE SKIN WRAPPER
// Encapsulates module view with independent presentation tokens
// Governed by M2 Single CMD: Global Module Individual Skin Control
// =========================================================================

import React, { useState, useEffect } from 'react';
import {
  m2ModuleSkinControllerService,
  ModuleSkin,
} from '../../services/m2ModuleSkinControllerService';

interface M2ModuleSkinWrapperProps {
  moduleId: string;
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export const M2ModuleSkinWrapper: React.FC<M2ModuleSkinWrapperProps> = ({
  moduleId,
  children,
  className = '',
  id,
}) => {
  const [skin, setSkin] = useState<ModuleSkin>(() =>
    m2ModuleSkinControllerService.getSkin(moduleId)
  );

  useEffect(() => {
    setSkin(m2ModuleSkinControllerService.getSkin(moduleId));

    const unsubscribe = m2ModuleSkinControllerService.subscribe((changedModuleId) => {
      const canonical = m2ModuleSkinControllerService.getCanonicalModuleId(moduleId);
      if (!changedModuleId || changedModuleId === canonical) {
        setSkin(m2ModuleSkinControllerService.getSkin(moduleId));
      }
    });

    return () => unsubscribe();
  }, [moduleId]);

  const skinClass = m2ModuleSkinControllerService.getSkinCssClass(moduleId);

  return (
    <div
      id={id || `m2-module-skin-container-${moduleId}`}
      data-module-skin={skin.toLowerCase()}
      data-module-id={m2ModuleSkinControllerService.getCanonicalModuleId(moduleId)}
      className={`m2-module-skin-wrapper w-full min-h-0 flex-1 flex flex-col transition-colors duration-200 ${skinClass} ${className}`}
    >
      {children}
    </div>
  );
};
