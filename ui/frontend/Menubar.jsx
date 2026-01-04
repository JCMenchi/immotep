// ui/frontend/Menubar.jsx

// React hooks
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';

// Lucide React icons
import { MapPin } from 'lucide-react';

// redux actions and selectors
import {
    changeQueryLimit,
    changePosition,
    changeYear,
    selectQueryLimit,
    selectAvgPrice,
    selectAvgPriceSQM,
    selectYear
} from './store/uiparamSlice';

// service for API calls
import service from './poi_service';

/**
 * Menubar component provides navigation and control bar for real estate data visualization.
 * 
 * @component
 * @description
 * Displays average property prices, provides address search with geocoding,
 * year filtering (2016-2023), query limit control,
 * UI theme toggle and geolocation finder.
 * 
 * Uses Redux for state management with the following global states:
 * - limit: Maximum number of query results
 * - avgprice: Average property price
 * - avgpriceSQM: Average price per square meter
 * - year: Selected year filter
 * - UITheme: Current UI theme ('light' or 'dark')
 * 
 * @example
 * ```jsx
 * <Menubar />
 * ```
 * @returns {JSX.Element} A Tailwind CSS container with navigation controls
 */
export default function Menubar() {
    // state from redux global store
    const limit = useSelector(selectQueryLimit);
    const avgprice = useSelector(selectAvgPrice);
    const avgpriceSQM = useSelector(selectAvgPriceSQM);
    const year = useSelector(selectYear);

    // get reducer dispatcher
    const dispatch = useDispatch();

    /**
     * Uses browser geolocation API to set user's current position
     */
    const findMe = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(pos => {
                dispatch(changePosition([pos.coords.latitude, pos.coords.longitude]));
            });
        }
        
    }

    // Local state declarations
    const [ currentLimit, setCurrentLimit ] = useState(limit);
    const [ currentYear, setYear ] = useState(year);
    const [ currentAddress, setCurrentAddress ] = useState("");
    
    /**
     * Geocodes an address string using the French government's API
     * and updates the position accordingly
     * 
     * {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "geometry": {
                    "type": "Point",
                    "coordinates": [
                        -2.316402,
                        48.21157
                    ]
                },
                "properties": {
                    "label": "1 La Ville Allain 22230 Trémorel",
                    "score": 0.9434745454545453,
                    "housenumber": "1",
                    "id": "22371_d415_00001",
                    "banId": "bdaa9e02-7eec-496e-8375-cf6aece94acf",
                    "name": "1 La Ville Allain",
                    "postcode": "22230",
                    "citycode": "22371",
                    "x": 305386.22,
                    "y": 6803424.77,
                    "city": "Trémorel",
                    "context": "22, Côtes-d'Armor, Bretagne",
                    "type": "housenumber",
                    "importance": 0.37822,
                    "street": "La Ville Allain",
                    "_type": "address"
                }
            }
        ],
        "query": "1 la ville allain tremorel"
    }
     * 
     * @param {string} addr - The address to geocode
     */
    const loadAddress = (addr) => {
        console.log(addr)
        const baseURL = "https://data.geopf.fr/geocodage/search/?q=" + addr

        service.get(baseURL)
        .then((response) => {
            const features = response.data.features;
            if (features.length > 0) {
                setCurrentAddress(features[0].properties.label);
                const pos = features[0].geometry.coordinates;
                console.log(features[0].properties, pos);
                dispatch(changePosition([pos[1], pos[0]]))
            }
        }).catch((error) => {
            console.error('Failed to found addres pos:', error);
        });
    }

    return (

        <div className="flex flex-row items-center gap-1 py-2 px-2 bg-gray-100 dark:bg-gray-800">
            <div className="flex-shrink-0">
                <h5 className="text-lg font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                    {avgprice > 0 && `Prix Moyen: ${avgprice.toFixed(0)} € `}
                    {avgpriceSQM > 0 && ` ${avgpriceSQM.toFixed(0)} €/m² `}
                </h5>
            </div>

            <div className="flex-1">
                <input
                    type="text"
                    placeholder="Address"
                    value={currentAddress}
                    onChange={(event) => {
                        setCurrentAddress(event.target.value);
                    }}
                    onBlur={() => {
                        loadAddress(currentAddress);
                    }}
                    onKeyUp={(event) => {
                        if (event.key == 'Enter') {
                            loadAddress(currentAddress);
                        }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
            </div>

            <div className="flex-shrink-0">
                <button 
                    onClick={() => {loadAddress(currentAddress);}}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:hover:bg-gray-600"
                >
                   Go
                </button>
            </div>

            <div className="flex-shrink-0">
                <div className="relative">
                    <label htmlFor="select-year" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year</label>
                    <select
                        id="select-year"
                        value={currentYear}
                        onChange={(event) => {
                            setYear(event.target.value);
                            dispatch(changeYear(event.target.value));
                        }}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                        <option value={-1}>All</option>
                        <option value={2016}>2016</option>
                        <option value={2017}>2017</option>
                        <option value={2018}>2018</option>
                        <option value={2019}>2019</option>
                        <option value={2020}>2020</option>
                        <option value={2021}>2021</option>
                        <option value={2022}>2022</option>
                        <option value={2023}>2023</option>
                        <option value={2024}>2024</option>
                        <option value={2025}>2025</option>
                    </select>
               </div>
            </div>
            
            <div className="flex-shrink-0">
                <label htmlFor="limit-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Limit</label>
                <input
                    id="limit-input"
                    type="number"
                    style={{ width: 80 }}
                    value={currentLimit}
                    onChange={(event) => {
                        setCurrentLimit(event.target.value)
                    }}
                    onKeyUp={(event) => {
                        if (event.key == 'Enter') {
                            dispatch(changeQueryLimit(Number(currentLimit)));
                        }
                    }}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-right"
                />
            </div>
           
            <div>
                <button 
                    onClick={() => findMe()} 
                    className="p-2 text-gray-700 hover:text-blue-600 focus:outline-none dark:text-gray-300 dark:hover:text-blue-400"
                    title="Find my location"
                >
                  <MapPin size={20} />
                </button>
            </div>

        </div>
    );
}

