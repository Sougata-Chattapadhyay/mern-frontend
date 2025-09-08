import './App.css';
import React,{Suspense} from "react";
import {BrowserRouter as Router,Route,Redirect,Switch} from 'react-router-dom';

// import Users from './user/pages/Users';
// import NewPlaces from './places/pages/NewPlaces';
// import UpdatePlace from './places/pages/UpdatePlace';
// import UserPlaces from './places/pages/UserPlaces';
// import Auth from './user/pages/Auth';
import MainNevigation from './shared/components/Nevigation/MainNevigation';
import { AuthContext } from './shared/context/auth-context';
import { useAuth } from './shared/hooks/auth-hook';
import LoadingSpinner from './shared/components/UIElements/LoadingSpinner';

const Users = React.lazy(()=>import('./user/pages/Users'));
const NewPlaces = React.lazy(()=>import('./places/pages/NewPlaces'));
const UpdatePlace = React.lazy(()=>import('./places/pages/UpdatePlace'));
const UserPlaces = React.lazy(()=>import('./places/pages/UserPlaces'))
const Auth = React.lazy(()=>import('./user/pages/Auth'));

function App() {
  const {token, login, logout, userId} = useAuth()
  let routes;
  if(token){
    // 
    routes = (
      <Switch> 
        <Route path="/" exact >
          <Users />
        </Route>
        <Route path="/:userId/places" exact> 
          <UserPlaces />
        </Route>
        <Route path="/places/new" exact >
          <NewPlaces />
        </Route>
        <Route path="/places/:placeId">
          <UpdatePlace />
        </Route>
        <Redirect to="/" />
      </Switch>
    )
  }else{
    routes = (
      <Switch> 
        <Route path="/" exact >
          <Users />
        </Route>
        <Route path="/:userId/places" exact> 
          <UserPlaces />
        </Route>
        <Route path="/auth" exact >
          <Auth />
        </Route>
        <Redirect to="/auth" />
      </Switch>
    );
  }

  return (
    <AuthContext.Provider value={{isLoggedIn:!!token,token:token,userId:userId,login:login,logout:logout}}>
      <Router>
        <MainNevigation />
        <main>
          <Suspense fallback={
            <div className='center'>
              <LoadingSpinner />
            </div>
          }>
            {routes}
          </Suspense>
        </main>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;
