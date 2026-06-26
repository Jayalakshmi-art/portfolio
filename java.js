document.querySelector(".button_send").addEventListener("click", function() {
    alert("Thanks for connecting! We'll be in touch soon.");
    document.querySelector(".firstname").value = "";
    document.querySelector(".lastname").value = "";
    document.querySelector("._mail").value = "";
  });