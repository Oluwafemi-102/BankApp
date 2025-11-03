// =================================================================
// 1. BUSINESS LOGIC (The "Backend" - How the bank works)
// =================================================================

/**
 * Bank Constructor: Manages all accounts in the application.
 */
function Bank() {
  this.Accounts = {}; // Use an object to store accounts, with account.id as the key.
  // this.cashBack = 0.19;
}

/**
 * Adds a new account to the bank's records.
 * @param {Account} account - The account object to be added.
 */
Bank.prototype.AddAcount = function (account) {
  // Generate a unique ID for the account and assign it directly.
  account.id = generateMixedId();
  this.Accounts[account.id] = account;
  console.log("New account added. Current bank state:", this.Accounts); // For debugging
}

/**
 * Finds an account by its ID.
 * @param {string} id - The ID of the account to find.
 * @returns {Account|false} - The account object if found, otherwise false.
 */
Bank.prototype.findAccount = function (id) {
  if (this.Accounts[id]) {
    return this.Accounts[id];
  }
  return false;
}

/**
 * Finds an account by username and password for login purposes.
 * @param {string} username - The user's username.
 * @param {string} password - The user's password.
 * @returns {Account|null} - The account object if found, otherwise null.
 */
Bank.prototype.findAccountByCredentials = function (username, password) {
  // Object.values gets an array of all accounts, then we search through it.
  return Object.values(this.Accounts).find(acc => acc.userName === username && acc.password === password) || null;
}


/**
 * Account Constructor: Represents a single user account.
 */
function Account(username, emailaddress, dateofbirth, nin, password) {
  this.id = null; // Will be set by the Bank
  this.userName = username;
  this.emailAddress = emailaddress;
  this.dateOfBirth = dateofbirth;
  this.NIN = nin;
  this.password = password;
  this.balance = 0; // Start with a balance of 0
  this.accountNumber = generateAccountNumber();
  this.BVN = bvnNumber();
  this.bankName = 'Fernandez Bank of Africa';
  this.transactions = []; // To store a history of transactions
}

/**
 * Adds a transaction to the account's history.
 * @param {string} type - e.g., "Deposit", "Withdrawal", "Transfer"
 * @param {number} amount - The transaction amount.
 * @param {string} description - A brief description of the transaction.
 */
Account.prototype.addTransaction = function (type, amount, description) {
  this.transactions.push({
    date: new Date().toLocaleString(),
    type: type,
    amount: amount,
    description: description
  });
};


// =================================================================
// 2. HELPER FUNCTIONS (Utilities)
// =================================================================

function generateMixedId(length = 10) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generateAccountNumber() {
  return Math.floor(1000000000 + Math.random() * 9000000000);
}

function bvnNumber() {
  return Math.floor(1000000000 + Math.random() * 9000000000);
}

/**
 * Validates password strength and provides feedback to the user.
 * @param {string} password - The password to validate.
 */
function validatePassword(password) {
  const hasNumber = /\d/;
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/;
  let passwordCheck = "";

  if (password.length < 8) {
    passwordCheck = "❌ Password must be at least 8 characters long.";
  } else if (!hasNumber.test(password)) {
    passwordCheck = "❌ Password must contain at least one number.";
  } else if (!hasSpecialChar.test(password)) {
    passwordCheck = "❌ Password must contain at least one special character.";
  } else {
    passwordCheck = "✅ Password is valid!";
  }
  $("#passwordValid").text(passwordCheck);
  // Return true if valid, false otherwise, for form submission logic.
  return passwordCheck === "✅ Password is valid!";
}

/**
 * Shows a message element for a set duration, then fades it out.
 * @param {string} selector - The jQuery selector for the element to show.
 * @param {number} durationInSeconds - How long to show the message.
 */
function showTemporaryMessage(selector, durationInSeconds) {
  $(selector).fadeIn();
  setTimeout(function () {
    $(selector).fadeOut();
  }, durationInSeconds * 1000);
}


// =================================================================
// 3. APPLICATION STATE & UI LOGIC
// =================================================================

// --- Global State Variables ---
let flowCashBank = new Bank(); // The main bank instance for our app
let currentAccount = null; // Will hold the account object of the logged-in user

// --- jQuery `document.ready` ---
$(document).ready(function () {
  // --- Initial UI Setup ---
  $("#login, #form,.loader-container, #bankPage, #login-successful, #login-unsuccessful, #nin-message, #sign-up-message-blur, #unavailable-feature, #unavailable-history, .Transactions-message, #Transaction-bar, #Notifications-bar, #Profile-bar, .fa-eye-slash, #money-show, #ad-2, #ad-3, #ad-4, .chat-popup").hide();

  // --- Entry Ad Countdown ---
  showTemporaryMessage("#entry-ads", 7);
  setTimeout(() => {
    $("#form").fadeIn();
  }, 8000);


  // --- Form Toggling ---
  $("#sign-up").click(() => {
    $("#login").hide();
    $("#signIn").slideToggle();
  });
  $("#sign-in2").click(() => {
    $("#login").fadeIn();
    $("#signIn").hide();
  });
  $("#pwd").hover(() => $(".pwd-text").slideToggle());

  // --- Live Password Validation on Sign Up ---
  $("#password2").on("input", function () {
    $(".pwd-text").css("color", "red").fadeIn();
    validatePassword($(this).val());
  });

  // --- Sign In Form Submission ---
  $("#form-one").submit(function (event) {
    event.preventDefault();
    let userName = $("#username1").val();
    let password = $("#password1").val();

    // **MODIFIED LOGIN LOGIC**
    // Find the account using our bank's method
    const foundAccount = flowCashBank.findAccountByCredentials(userName, password);

    if (foundAccount) {
      currentAccount = foundAccount; // Set the global current user
      showTemporaryMessage("#login-successful", 3);
      setTimeout(() => {
        $("#form").fadeOut();
        $('.loader-container').fadeIn();
        $("#bankPage").fadeIn();
        renderBankPage(); // Update the bank page with user's data
      }, 3000);
    } else {
      showTemporaryMessage("#login-unsuccessful", 3);
    }
    setTimeout(() => {
      $('.loader-container').fadeOut();
    }, 10000);
  });

  // --- Sign Up Form Submission ---
  $("#form-two").submit(function (event) {
    event.preventDefault();

    let userName = $("#username2").val();
    let dateOfBirth = $("#date-of-birth").val();
    let nin = $("#nin").val();
    let email = $("#email").val();
    let password = $("#password2").val();

    // **Validation**
    if (nin.length !== 11) {
      showTemporaryMessage("#nin-message", 3);
      return;
    }
    if (!validatePassword(password)) {
      // The validatePassword function already shows the user the error.
      return;
    }

    // **MODIFIED SIGN UP LOGIC**
    // 1. Create a new Account object
    const newAccount = new Account(userName, email, dateOfBirth, nin, password);
    // 2. Add it to our bank
    flowCashBank.AddAcount(newAccount);

    // 3. Show success message and switch to login form
    $("#sign-up-message-blur .alert-heading").text("Success!");
    $("#sign-up-message-blur p").html(`Account for <strong>${userName}</strong> created successfully.<br>Your new Account Number is: <strong>${newAccount.accountNumber}</strong>.<br>Please log in.`);

    $("#sign-up-message-blur").slideDown();
    setTimeout(() => {
      $("#sign-up-message-blur").fadeOut();
      $("#login").show();
      $("#signIn").hide();
      // Reset the sign-up form for the next user
      $("#form-two")[0].reset();
      $("#passwordValid").text("");
    }, 7000); // Give user 5 seconds to read their new account number
  });

  // =========================================================
  // --- Bank Page Functionality ---
  // =========================================================

  /**
   * Updates the bank page with the current user's data.
   */
  function renderBankPage() {
    if (!currentAccount) return; // Safety check

    // Format balance to currency string (e.g., ₦1,234.56)
    const formattedBalance = currentAccount.balance.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });

    $(".name").text(currentAccount.userName);
    $("#balance-amount").text(formattedBalance);
    $("#account-number-display").text(currentAccount.accountNumber);

    // Render transaction history
    renderTransactionHistory();
  }

  /**
   * Renders the transaction list for the current user.
   */
  function renderTransactionHistory() {
    $("#history-list").empty(); // Clear old list
    if (currentAccount && currentAccount.transactions.length > 0) {
      // Loop through transactions in reverse to show newest first
      [...currentAccount.transactions].reverse().forEach(tx => {
        const amountClass = tx.type === 'Deposit' ? 'text-success' : 'text-danger';
        const sign = tx.type === 'Deposit' ? '+' : '-';
        const formattedAmount = tx.amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });

        const listItem = `
                    <li class="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                            <h6 class="mb-0">${tx.type}</h6>
                            <small class="text-muted">${tx.description} - ${tx.date}</small>
                        </div>
                        <span class="badge ${amountClass} rounded-pill fs-6">${sign}${formattedAmount}</span>
                    </li>`;
        $("#history-list").append(listItem);
      });
      $("#unavailable-history").hide();
    } 
  }

  $("#Transaction").click(function () {
    $("#history-list").fadeToggle();
  })


  // --- Toggle Balance Visibility ---
  $(".fa-eye").click(function () {
    $("#money-show").show();
    $("#money-hide").hide();
    $(this).hide();
    $(".fa-eye-slash").show();
  });
  $(".fa-eye-slash").click(function () {
    $("#money-show").hide();
    $("#money-hide").show();
    $(this).hide();
    $(".fa-eye").show();
  });

  // --- Transaction Bar Logic ---
  function openTransactionBar(type) {
    $("#Transaction-bar").fadeIn();
    $("#transaction-type").text(type);
    // Reset fields
    $("#transaction-form")[0].reset();
    $(".read-not").prop("disabled", false);

    // Configure fields based on transaction type
    if (type === "Deposit" || type === "Withdraw") {
      $(".read-not").prop("disabled", true);
    }
    if (type === "To FBA") {
      $(".read-not").prop("disabled", true);
      $(".acc").prop("disabled", false);
    }
  }

  $("#deposit").click(() => openTransactionBar("Deposit"));
  $("#FBA").click(() => openTransactionBar("To FBA"));
  $("#Bank").click(() => openTransactionBar("To Bank"));
  $("#Withdraw").click(() => openTransactionBar("Withdraw"));
  $("#Transfer").click(() => openTransactionBar("Transfer"));
  $("#close-transactions-bar").click(() => $("#Transaction-bar").hide());

  // --- Process a Transaction ---
  $("#transaction-form").submit(function (event) {
    event.preventDefault();
    if (!currentAccount) return;

    const type = $("#transaction-type").text();
    const amount = parseFloat($("#transaction-amount").val());
    let description = "Self transaction";

    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    switch (type) {
      case "Deposit":
        currentAccount.balance += amount;
        currentAccount.addTransaction("Deposit", amount, "Cash Deposit");
        $("#transaction-message-type").text("DEPOSIT");
        $("#transaction-successfull").show();
        setTimeout(() => {
          $("#transaction-successfull").fadeOut();
        }, 2000);

        // alert("Deposit Successful!");
        break;
      case "Withdraw":
      case "To FBA":
      case "To Bank":
      case "Transfer":
        if (currentAccount.balance < amount) {
          $("#insufficient-funds").show();
          setTimeout(() => {
            $("#insufficient-funds").fadeOut();
          }, 2000);
          return; // Stop the transaction
        }
        currentAccount.balance -= amount;
        if (type === "Transfer") {
          description = `Transfer to ${$("#recipient-bank").val()} - ${$("#recipient-account").val()}`;
        }
        currentAccount.addTransaction(type, amount, description);
        $("#transaction-message-type").text("TRANSACTIONS");
        $("#transaction-successfull").show();
        setTimeout(() => {
          $("#transaction-successfull").fadeOut();
        }, 2000);
        break;
    }

    // After transaction, update the UI and close the bar
    renderBankPage();
    $("#Transaction-bar").fadeOut();
  });


  // --- Other UI Toggles ---
  $(".unavailable-feature").click(() => showTemporaryMessage("#unavailable-feature", 2));
  $("#Notifications").click(() => showTemporaryMessage("#Notifications-bar", 4));
  $("#Profile").click(() => showTemporaryMessage("#Profile-bar", 4));

  // Check for history on click
  $("#Transaction").click(function () {
    if (!currentAccount || currentAccount.transactions.length === 0) {
      showTemporaryMessage("#unavailable-history", 2);
    }
  });

  // --- Profile Picture Upload ---
  $('.pen').click(() => $('#fileInput').click());
  $('#fileInput').change(function (e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function (event) {
        $('.image-container').css({
          'background-image': `url(${event.target.result})`,
          'background-size': 'cover',
          'background-position': 'center'
        });
        $('.fa-user').hide();
        $('#fa-circle-exclamation').hide();
      };
      reader.readAsDataURL(file);
    }
  });

  // --- chatBox ---
  const gifBtn = document.getElementById("customer-service-gifs");
  const chatBox = document.getElementById("chatBox");
  const closeBtn = document.getElementById("closeChat");
  const sendBtn = document.getElementById("sendBtn");
  const chatBody = document.getElementById("chatBody");
  const userInput = document.getElementById("userInput");

  // Show chat window
  gifBtn.addEventListener("click", () => {
    chatBox.style.display = "flex";
    userInput.focus();
  });

  // Close chat window
  closeBtn.addEventListener("click", () => {
    chatBox.style.display = "none";
  });

  // Send message
  sendBtn.addEventListener("click", sendMessage);
  userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });

  function sendMessage() {
    const text = userInput.value.trim();
    if (text === "") return;

    // User message
    const userMsg = document.createElement("div");
    userMsg.className = "chat-msg user";
    userMsg.textContent = text;
    chatBody.appendChild(userMsg);

    userInput.value = "";
    chatBody.scrollTop = chatBody.scrollHeight;

    // Simulated bot response
    setTimeout(() => {
      const botMsg = document.createElement("div");
      botMsg.className = "chat-msg bot";
      botMsg.innerHTML = getBotResponse(text);
      chatBody.appendChild(botMsg);
      chatBody.scrollTop = chatBody.scrollHeight;
    }, 700);
  }

  // Basic responses (you can expand this)
  function getBotResponse(input) {
    input = input.toLowerCase();
    if (input.includes("hello") || input.includes("hi")) {
      return "Hi there! 😊 How can I help you today?";
    } else if (input.includes("price") || input.includes("cost")) {
      return "Our pricing depends on your needs. Could you please specify what service you’re interested in?";
    } else if (input.includes("thanks")) {
      return "You're very welcome! 🙏";
    } else {
      return "I’ll forward your message to a human agent shortly. 💬";
    }
  }

  // --- Advertisement Carousel Logic (FIXED) ---
  const ads = ["#ad-1", "#ad-2", "#ad-3", "#ad-4"];
  let currentAdIndex = 0;
  setInterval(function () {
    $(ads[currentAdIndex]).fadeOut(500, function () {
      // Increment index, and loop back to 0 if it goes past the end
      currentAdIndex = (currentAdIndex + 1) % ads.length;
      $(ads[currentAdIndex]).fadeIn(500);
    });
  }, 5000); // Switch every 5 seconds
});