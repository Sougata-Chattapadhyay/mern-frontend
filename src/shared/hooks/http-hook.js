import {useState, useCallback, useRef, useEffect} from 'react';

export const useHttpClient = () => {
    const [isLoading,setIsLoading] = useState(false);
    const [error,setError] = useState();
    const activeHttpRequests = useRef([]);
    const sendRequest = useCallback(
        async (url,method = 'GET', body = null, headers = {}) => {
        setIsLoading(true);
        const httpAbortCtrl = new AbortController()
        activeHttpRequests.current.push(httpAbortCtrl);

        try {
            const resp = await fetch(url,{
                method,
                headers,
                body,
                signal : httpAbortCtrl.signal
            });
            const respData = await resp.json();
            activeHttpRequests.current = activeHttpRequests.current.filter(reqCtrl => reqCtrl!== httpAbortCtrl);
            if(!resp.ok){
                throw new Error(respData.message);
            }
            setIsLoading(false);
            return respData;
        } catch (error) {
            if(!error.message.includes("signal is aborted without reason")){
                setError(error.message);
                console.log("Error msg ",typeof(error.message));
                setIsLoading(false);
                throw error
            }
            
        }
        setIsLoading(false);
        
        }
    )
    const clearError = () => {
        setError(false);
    }
    useEffect(() => {
        return () => {
            activeHttpRequests.current.forEach(abortCtrl => abortCtrl.abort());
        }
    },[]);
    return {
        isLoading,
        error,
        sendRequest,
        clearError
    }
}