import {MapContainer, TileLayer, Polyline, Marker} from 'react-leaflet'
import "leaflet/dist/leaflet.css"
import React, { useState, useEffect } from 'react'
import L from 'leaflet';
import './index.css'


const VehicleMap = () => {

    //initial center coordinates of the map
    const INITIAL_CENTER = [17.385044, 78.486671]
    const [roads, setRoads] = useState([]);
    const [fullRouteCoords, setFullRouteCoords] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [speed, setSpeed] = useState(0)

    const customIcon = L.divIcon({
    className: "text-2xl",
    html: '<span style="font-size:24px;">🚗</span>',
        iconSize:[40,40]
    })

    //fetching all coordinates
    useEffect(() => {
        const gettingData = async () => {
        try{

            const response = await fetch('/dummy-route.json')
            if(!response.ok){
                throw new Error(`Error in response status: ${response.status}`);
            }
            const data = await response.json()
            setRoads(data)
            }
            catch(error){
                console.error('Error in fetching coordinates: ',error)
            }
        }
        gettingData()
    },[])


    //fetching polyline coordinates
    useEffect(() => {
        if(roads.length < 2)return;

        const start = `${roads[0].longitude},${roads[0].latitude}`;
        const end = `${roads[roads.length - 1].longitude},${roads[roads.length - 1].latitude}`

        const url =  `https://router.project-osrm.org/route/v1/driving/${start};${end}?overview=full&geometries=geojson`;

        const getRoute = async () => {
            try{
                const response = await fetch(url);
                const data = await response.json();

                if(data.routes && data.routes.length > 0){
                    const coordinates = data.routes[0].geometry.coordinates.map(coord => [
                        coord[1],
                        coord[0]
                    ]);
                    setFullRouteCoords(coordinates)
                }

            }
            catch(error){
                console.error('Error fetching route: ',error)
            }
        }
        getRoute()

    },[roads])

    //for car movements
    useEffect(() => {

        if(!isRunning || fullRouteCoords.length === 0){
            return;
        }

        const interval = setInterval(() => {
            setCurrentIndex((prev) => {
                if(prev < fullRouteCoords.length -1){
                    setSpeed((Math.random() * 30+40).toFixed(2));
                    return prev+1;
                }

                else{
                    setIsRunning(false);
                    return prev;
                }}
            
        );

        }, 300)
        return () => clearInterval(interval)
}, [isRunning, fullRouteCoords])


  return (
    <div>
        <h1>Vehicle Tracker App</h1>
        <MapContainer center={INITIAL_CENTER} zoom={15} style={{height:'70vh', width:'80%', margin:'auto'}}>
            <TileLayer url='https://tile.openstreetmap.org/{z}/{x}/{y}.png' 
             attribution= '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
             {fullRouteCoords.length > 0 && <Polyline positions={fullRouteCoords}  color="blue" />}
            {fullRouteCoords.length > 0 && <Marker position={fullRouteCoords[currentIndex]}  icon={customIcon} />}
       
        </MapContainer>
        <div className='para-and-buttons-container'>
        <div className='paragraphs-container'>
        <p>🚀 Speed: {speed} km/h</p>
        <p>🕒 Elapsed Time: {currentIndex}s</p>
        {fullRouteCoords[currentIndex] && (
          <p>
            📍 Current Location:{" "}
            {fullRouteCoords[currentIndex][0].toFixed(5)},{" "}
            {fullRouteCoords[currentIndex][1].toFixed(5)}
          </p>
        )}
      </div>
        <div className='buttons-container'>
            <button className='start-button' onClick={() => setIsRunning(true)}>Start</button>
            <button className='stop-button' onClick={() => setIsRunning(false)}>Stop</button>
        </div>
        </div>
    </div>
  )
}

export default VehicleMap