import React from 'react';
import { useSelector } from 'react-redux';

import { selectCenterPosition, selectZoom, selectUITheme} from './store/uiparamSlice';

import { MapViewer } from './MapViewer';
import Menubar from './Menubar';

/**
 * Main Application Component
 * 
 */
export default function App() {

  // local state
  const position = useSelector(selectCenterPosition);
  const zoom = useSelector(selectZoom);
  const UITheme = useSelector(selectUITheme);

  return (
      <React.StrictMode>
        <div class={`flex flex-col size-full ${UITheme === 'dark' ? 'dark' : 'light'}`}>
          <div>
            <Menubar/>
          </div>
          <div class="flex-1">
            <MapViewer initposition={position} initZoom={zoom} />
          </div>
        </div>
      </React.StrictMode>
  );
}
