import { useState, useCallback, useEffect } from "react";
let logoutTimer;
export const useAuth = () => {
    const [token,setToken] = useState(false);
    const [tokenExpirationDate,setokenExpirationDate] = useState();
    const [userId,setUserId] = useState();
    
    const login = useCallback((uid,token,expirationDate)=>{
      setToken(token);
      setUserId(uid);
      const expirationToken = expirationDate || new Date(new Date().getTime() + 1000 *60*60);
      setokenExpirationDate(expirationToken)
      localStorage.setItem(
        'userData',
        JSON.stringify({userId:uid, token:token,expiration:expirationToken.toISOString()})
      );
  
    },[]);
    const logout = useCallback(()=>{
      setToken(false);
      setokenExpirationDate(null);
      setUserId(null);
      localStorage.removeItem('userData');
    },[]);
  
    useEffect(()=>{
      const storedData = JSON.parse(localStorage.getItem('userData'));
      if(
        storedData && 
        storedData.token &&
        new Date(storedData.expiration) > new Date()
      ){
        login(storedData.userId,storedData.token, new Date(storedData.expiration));
      }
    },[login]);
  
    useEffect(()=>{
      if(token && tokenExpirationDate){
        const remainingTime = tokenExpirationDate.getTime() - new Date().getTime();
       logoutTimer =  setTimeout(logout,remainingTime)
      }
      else{
        clearInterval(logoutTimer);
      }
    },[token,logout,tokenExpirationDate]);

    return { token, login, logout, userId };
}