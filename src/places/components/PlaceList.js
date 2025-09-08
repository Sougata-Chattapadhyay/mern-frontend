import React from "react";

import "./PlaceList.css";
import Card from "../../shared/components/UIElements/Card";
import PlaceItem from "./PlaceItem";
import Button from "../../shared/components/FormElements/Button";

const PlaceList = props =>{
    if(props.items.length === 0){
        return <div className="place-list center">
            <Card>
                <h2>No place found. Maybe create one?</h2>
                <Button to="/places/new">Share Place</Button>
            </Card>
        </div>;
    }
    return (
    <React.Fragment>
        
        <ul className="place-list">
            {props.items.map(place => (
                <PlaceItem 
                    key={place.id} 
                    id={place._id} 
                    image={place.image} 
                    title={place.title} 
                    description={place.description} 
                    address={place.address} 
                    creatorId={place.creator} 
                    coordinate={place.location} 
                    onDelete = {props.onDeletePlace}
                />
            ))}
        </ul>
    </React.Fragment>
    )
}

export default PlaceList;