import React from 'react';
import { SetliteModuleView } from './setlite/SetliteModuleView';
import { SetliteModuleState } from '../types/setlite';

interface SetliteControlCenterViewProps {
  initialState?: SetliteModuleState;
  onUpdateState?: (state: SetliteModuleState) => void;
  onNavigateToTab?: (tab: string) => void;
}

export const SetliteControlCenterView: React.FC<SetliteControlCenterViewProps> = (props) => {
  return <SetliteModuleView {...props} />;
};

export default SetliteControlCenterView;
