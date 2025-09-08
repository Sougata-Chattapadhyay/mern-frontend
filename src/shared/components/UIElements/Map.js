import React, {useRef} from "react";
import "./Map.css"
const Map = props => {
    
    return <div className={`map ${props.classNames}`} style={props.style}>
        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/India-map-en.svg/1519px-India-map-en.svg.png" height="250px"/>
    </div>
};

export default Map;