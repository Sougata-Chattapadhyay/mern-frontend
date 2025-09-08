import React, {useState} from "react";
import { Link } from "react-router-dom";

import MainHeader from "./MainHeader";
import "./MainNevigation.css";
import NavLinks from "./NavLinks";
import SideDrawer from "./SideDrawer";
import Backdrop from "../UIElements/Backdrop";

const MainNevigation = props =>{
    const [drawerIsOpen,setDrawerIsOpen] = useState(false);
    
    const openDrawerHandler = () =>{
        setDrawerIsOpen(true);
    }
    const closerDrawerHandler = () =>{
        setDrawerIsOpen(false);
    }
    return (
        <React.Fragment>
        {drawerIsOpen && <Backdrop onClick={closerDrawerHandler}/>}
       
        <SideDrawer show={drawerIsOpen} onClick={closerDrawerHandler}className="main-navigation__drawer-nav">
            <nav>
            <NavLinks /> 
            </nav>
        </SideDrawer>
        <MainHeader>
            <button className="main-navigation__menu-btn" onClick={openDrawerHandler}>
                <span />
                <span />
                <span />
            </button>
            <h1 className="main-navigation__title"><Link to="/">YourPlace</Link></h1>
            <nav className="main-navigation__header-nav">
                <NavLinks />
            </nav>
        </MainHeader>
        </React.Fragment>
    );
};

export default MainNevigation;