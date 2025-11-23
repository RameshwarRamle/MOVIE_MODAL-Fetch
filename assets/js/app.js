const cl = console.log;

const movieForm = document.getElementById("movieForm");
const title = document.getElementById("title");
const imgPath = document.getElementById("imgPath");
const content = document.getElementById("content");
const rating = document.getElementById("rating");
const nfxBtn = document.getElementById("nfxBtn");
const movieModel = document.getElementById("movieModel");
const backDrop = document.getElementById("backDrop");
const spinner = document.getElementById("spinner");


const submitBtn = document.getElementById("submitBtn");
const updateBtn = document.getElementById("updateBtn");
const movieContainer = document.getElementById("movieContainer");
const closeBtn = document.querySelectorAll(".closeBtn");


const BASE_URL = "https://movie-modal-30c9e-default-rtdb.firebaseio.com";

const POST_URL = "https://movie-modal-30c9e-default-rtdb.firebaseio.com/moviemodal.json";


function createarr(obj) {
    let moviesarr = [];

    for (const key in obj) {
        moviesarr.unshift({ ...obj[key], id: key })
    }
    return moviesarr
}


const RatingClass = (rating) => {
    if (rating > 4) {
        return "badge-success";
    }
    else if (rating > 2 && rating <= 4) {
        return "badge-warning";
    }
    else {
        return "badge-danger";
    }
}

function toggleSpinner(flag) {
    if (flag) {
        spinner.classList.remove("d-none");  
    } else {
        spinner.classList.add("d-none");
    }
}


function snackbar(title, icon) {
    swal.fire({
        title,
        icon,
        timer: 2000
    })
}



const onModalToggle = () => {

    movieModel.classList.toggle("active");
    backDrop.classList.toggle("active");
    movieForm.reset();
    submitBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
}


function fetchallmovies() {
    fetch(POST_URL, {
        method: "GET",
        headers: {
            "AUTH": "Token from Localstorage",
            "content-type": "application/json"
        }
    })
        .then(res => res.json())
        .then(res => {
            cl(res)
            let movies = createarr(res);
            Templating(movies)
        })
}
fetchallmovies()



const Templating = (arr) => {
toggleSpinner(true)

    fetch(POST_URL, {
        method: "GET",
        headers: {
            "AUTH": "Token from Localstorage",
            "content-type": "application/json"
        }
    })
        .then(res => res.json())
        .then(res => {
            cl(res)
            let result = arr.map(movie => {
                return `
            <div class="col-md-3 mb-4" id="${movie.id}">
                <div class="card movieCard text-white">
                    <div class="card-header p-0">
                        <div class="row">
                            <div class="col-10">
                                <h5>${movie.title}</h5>
                            </div>
                            <div class="col-2">
                                <h6> <span class="badge ${RatingClass(movie.rating)}">${movie.rating}</span></h6>
                            </div>
                        </div>
                    </div>
                    <div class="card-body p-0">
                        <figure>
                            <img src=${movie.imgPath} alt="">
                            <figcaption>
                                <h5>${movie.title}</h5>
                                <p>${movie.content}</p>
                            </figcaption>
                        </figure>
                    </div>
                    <div class="card-footer d-flex justify-content-between p-0">
                        <button class="btn btn-sm btn-outline-success" onclick = "onEdit(this)">Edit</button>
                        <button class="btn btn-sm btn-outline-danger" onclick = "onRemove(this)">Remove</button>
                    </div>
                </div>
            </div>
          
        `;
            })

            movieContainer.innerHTML = result.join("");
            toggleSpinner(false)
        })
}




const onRemove = async (ele) => {
    toggleSpinner(true)

    
    Swal.fire({
        title: "Do you want to remove this movie?",
        showCancelButton: true,
        confirmButtonText: "Remove",
    }).then((result) => {
        if (result.isConfirmed) {
            let remove_id = ele.closest(".col-md-3").id;

            const REMOVE_URL = `${BASE_URL}/moviemodal/${remove_id}.json`;

            fetch(REMOVE_URL, {
                method: "DELETE",
                body: null,
                headers: {
                    "AUTH": "Token from Localstorage",
                    "ontent-type": "application/json"
                }
            })
                .then(res => res.json())
                .then(res => {
                    cl(res)
                    ele.closest(".col-md-3").remove();
                    snackbar(`Movie of ID${remove_id} deleted successfully`, "success")
                })
                .catch(err => {
                    cl(err)
                    snackbar(err, "error")
                })
                .finally(() =>{
                    toggleSpinner(false);
                })
                
        }
    });


}


function onSubmit(eve) {
    eve.preventDefault();

    toggleSpinner(true)

    let movie_obj = {
        title: title.value,
        imgPath: imgPath.value,
        content: content.value,
        rating: rating.value,
    }
    
    fetch(POST_URL, {
        method: "POST",
        body: JSON.stringify(movie_obj),
        headers: {
            "AUTH": "Token from Localstorage",
            "content-type": "application/json"
        }
    })
        .then(res => res.json())
        .then(res => {
            cl(res)
            let div = document.createElement("div");
            div.className = "col-md-3 mb-4";
            div.id = res.name;
            div.innerHTML = `
             <div class="card movieCard text-white">
                    <div class="card-header p-0">
                        <div class="row">
                            <div class="col-10">
                                <h5>${movie_obj.title}</h5>
                            </div>
                            <div class="col-2">
                                <h6> <span class="badge ${RatingClass(movie_obj.rating)}">${movie_obj.rating}</span></h6>
                            </div>
                        </div>
                    </div>
                    <div class="card-body p-0">
                        <figure>
                            <img src=${movie_obj.imgPath} alt="">
                            <figcaption>
                                <h5>${movie_obj.title}</h5>
                                <p>${movie_obj.content}</p>
                            </figcaption>
                        </figure>
                    </div>
                    <div class="card-footer d-flex justify-content-between p-0">
                        <button class="btn btn-sm btn-outline-success" onclick = "onEdit(this)">Edit</button>
                        <button class="btn btn-sm btn-outline-danger" onclick = "onRemove(this)">Remove</button>
                    </div>
                </div>`;

            movieContainer.prepend(div);
            movieForm.reset();
            onModalToggle();
            snackbar(`Movie od ID${res.name} created successfully`, "success")
        })
        .catch(err => {
            cl(err)
            snackbar(err, "error")
        })
        .finally(() =>{
            toggleSpinner(false)
        })
}




const onEdit = async (ele) => {
    onModalToggle()
    let EDIT_ID = ele.closest(".col-md-3").id;

    localStorage.setItem("EDIT_ID", EDIT_ID);

    const EDIT_URL = `${BASE_URL}/moviemodal/${EDIT_ID}.json`;
    toggleSpinner(true)
    fetch(EDIT_URL, {
        method: "GET",
        headers: {
            "AUTH": "Token from Localstorage",
            "content-type": "application/json"
        }
    })
        .then(res => res.json())
        .then(res => {
            cl(res)

            title.value = res.title
            imgPath.value = res.imgPath
            content.value = res.content
            rating.value = res.rating

            submitBtn.classList.add("d-none");
            updateBtn.classList.remove("d-none");
        })
        .catch(err =>{
            cl(err)
            snackbar(err, "error")
        })
        .finally(() =>{
            toggleSpinner(false)
        })

}


function onUpdate() {
    let update_id = localStorage.getItem("EDIT_ID");

    const UPDATE_URL = `${BASE_URL}/moviemodal/${update_id}.json`;

    let update_obj = {
        title: title.value,
        imgPath: imgPath.value,
        content: content.value,
        rating: rating.value,
        id: update_id
    }

    toggleSpinner(true)
    fetch(UPDATE_URL, {
        method: "PATCH",
        body: JSON.stringify(update_obj),
        headers: {
            "AUTH": "Token from Localstorage",
            "content-type": "application/json"
        }
    })
        .then(res => res.json())
        .then(res => {
            cl(res)

            let col3 = document.getElementById(update_id);

            col3.innerHTML = `<div class="card movieCard text-white">
                    <div class="card-header p-0">
                        <div class="row">
                            <div class="col-10">
                                <h5>${update_obj.title}</h5>
                            </div>
                            <div class="col-2">
                                <h6> <span class="badge ${RatingClass(update_obj.rating)}">${update_obj.rating}</span></h6>
                            </div>
                        </div>
                    </div>
                    <div class="card-body p-0">
                        <figure>
                            <img src=${update_obj.imgPath} alt="">
                            <figcaption>
                                <h5>${update_obj.title}</h5>
                                <p>${update_obj.content}</p>
                            </figcaption>
                        </figure>
                    </div>
                    <div class="card-footer d-flex justify-content-between p-0">
                        <button class="btn btn-sm btn-outline-success" onclick = "onEdit(this)">Edit</button>
                        <button class="btn btn-sm btn-outline-danger" onclick = "onRemove(this)">Remove</button>
                    </div>
                </div>`;
                snackbar(`Movie of ID${update_id} updated successfully`, "success")
        })
        .catch(err =>{
            cl(err)
            snackbar(err, "error")
        })
        .finally(() =>{
            toggleSpinner(false)
        })
    onModalToggle();
    
}



closeBtn.forEach(b => b.addEventListener("click", onModalToggle))
nfxBtn.addEventListener("click", onModalToggle);
movieForm.addEventListener("submit", onSubmit);
updateBtn.addEventListener("click", onUpdate);