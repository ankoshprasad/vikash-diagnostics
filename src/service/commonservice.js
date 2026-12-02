import axios from 'axios';

export function fetchData(year,config, callback, errorcallback){
    console.log(year)
    axios.get('http://localhost/extra-expenses/items/read?year='+year, config)
    .then(res => {
      //do something
      if(callback != null){
         callback(res);
      }
    })
    .catch(err => {
      // catch error
      if(errorcallback != null){
         errorcallback(err);
      }
    })
}

export function fetchTreatment(year,config, callback, errorcallback){
  console.log(year)
  axios.get('http://localhost/treatment/items/read?year='+year, config)
  .then(res => {
    //do something
    if(callback != null){
       callback(res);
    }
  })
  .catch(err => {
    // catch error
    if(errorcallback != null){
       errorcallback(err);
    }
  })
}

export function fetchDataLoad(config, callback, errorcallback){
  axios.get('http://localhost/extra-expenses/items/read', config)
  .then(res => {
    if(callback != null){
       callback(res);
    }
  })
  .catch(err => {
    // catch error
    if(errorcallback != null){
       errorcallback(err);
    }
  })
}

export function fetchTreatmentLoad(config, callback, errorcallback){
  axios.get('http://localhost/treatment/items/read', config)
  .then(res => {
    if(callback != null){
       callback(res);
    }
  })
  .catch(err => {
    // catch error
    if(errorcallback != null){
       errorcallback(err);
    }
  })
}

export function deleteData(id,config, callback, errorcallback){
  console.log(id)
  axios.post('http://localhost/extra-expenses/items/delete',{ id }, config)
  .then(res => {
    //do something
    if(callback != null){
       callback(res);
    }
  })
  .catch(err => {
    // catch error
    if(errorcallback != null){
       errorcallback(err);
    }
  })
}

export function deleteTreatment(id,config, callback, errorcallback){
  console.log(id)
  axios.post('http://localhost/treatment/items/delete',{ id }, config)
  .then(res => {
    //do something
    if(callback != null){
       callback(res);
    }
  })
  .catch(err => {
    // catch error
    if(errorcallback != null){
       errorcallback(err);
    }
  })
}

export function addPostData(dataValue,config, callback, errorcallback){
  console.log(dataValue)
  axios.post('http://localhost/extra-expenses/items/create',dataValue, config)
  .then(res => {
    //do something
    if(callback != null){
       callback(res);
    }
  })
  .catch(err => {
    // catch error
    if(errorcallback != null){
       errorcallback(err);
    }
  })
}

export function addTreatment(dataValue,config, callback, errorcallback){
  console.log(dataValue)
  axios.post('http://localhost/treatment/items/create',dataValue, config)
  .then(res => {
    //do something
    if(callback != null){
       callback(res);
    }
  })
  .catch(err => {
    // catch error
    if(errorcallback != null){
       errorcallback(err);
    }
  })
}

export function login(config, callback, errorcallback){
  axios.get('http://localhost/authentication/items/read',config)
  .then(res => {
    //do something
    if(callback != null){
       callback(res);
    }
  })
  .catch(err => {
    // catch error
    if(errorcallback != null){
       errorcallback(err);
    }
  })
}

export function editPostData(dataValue,config, callback, errorcallback){
  console.log(dataValue)
  axios.post('http://localhost/extra-expenses/items/update',dataValue, config)
  .then(res => {
    //do something
    if(callback != null){
       callback(res);
    }
  })
  .catch(err => {
    // catch error
    if(errorcallback != null){
       errorcallback(err);
    }
  })
}
export function editTreatment(dataValue,config, callback, errorcallback){
  console.log(dataValue)
  axios.post('http://localhost/treatment/items/update',dataValue, config)
  .then(res => {
    //do something
    if(callback != null){
       callback(res);
    }
  })
  .catch(err => {
    // catch error
    if(errorcallback != null){
       errorcallback(err);
    }
  })
}