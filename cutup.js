/*globals $:false */
// Using strict mode to help write better code
"use strict";

// Keep track of number of cutups output
var cutupNum = 1;

// Wait for jQuery
$(document).ready(function(){
	// Clipboard.JS - Instantiate and Local Fallback
	if (!window.ClipboardJS) {
		// Local fallback if CDN fails
		console.log("ClipboardJS CDN failed - loading locally via JQuery");
		$.getScript("libraries/clipboard.min.js", function() {
			// Instantiate Clipboard.JS
			var clipboard = new ClipboardJS('.btnClipboard');
		});
	} else {
		// Instantiate Clipboard.JS
		var clipboard = new ClipboardJS('.btnClipboard');
	}

	// Clear #textInput when #clearInputButton clicked
	$("#clearInputButton").click(function() {
		// console.log("#clearInputButton clicked");
		$("#textInput").val('');
	});

	// Clear #outputDiv when #clearOutputButton clicked
	$("#clearOutputButton").click(function() {
		// console.log("#clearOutputButton clicked");
		$("#outputDiv").empty();
		// Reset count of output
		// cutupNum = 0;
	});

	// Listen to #percentSlider
	$("#percentSlider").on('input', function () {
		// console.log("#percentSlider changed");
		$("#percentNumber").val($(this).val());
	});

	// Listen to #percentNumber
	$("#percentNumber").on('input', function(e){
		// Prevent user from entering value larger than 100 or smaller than 1
		// While still allowing them to delete it
		if ($(this).val() > 100 || $(this).val() < 1 &&
			e.keyCode !== 46 && // keyCode for delete
			e.keyCode !== 8 // keyCode for backspace
			)
		{
			e.preventDefault();

			// Set to 100 if user input more than 100
			if ($(this).val() > 100) {
				$(this).val(100);
			}
			// Set to 1 if user input less than 1
			else if ($(this).val() < 1) {
				$(this).val(1);
			}
		}

		// Update #percentSlider
		$("#percentSlider").val($(this).val());
	});

	// Load sample text from a spam email into input
	$("#sampleButton").click(function() {
		$.ajax({
			url:"spam.txt",
			dataType:"text",
			success:function(data) {
				$("#textInput").val(data);
			}
		});
	});


	// #submitButton clicked
	$("#submitButton").click(function() {
		// Hide Error div
		$("#outputError").hide();

		// Alert user if no text input
		if ($("#textInput").val().trim() == "") {
			alert("Enter some text!");
			return;
		}

		// Split #textInput into separate words
		var words = $("#textInput").val().split(/[ .,:;!@#$%&*()\n]+/);
		// console.log("Number of words:" + words.length);

		// Shuffle words
		words = shuffle(words);
		// console.log(words);

		// Create new string to store "cut-up"
		var output = "";

		// Int to keep track how long output is
		var outputWordCount = 0;

		// Get current percent
		var percent = $("#percentNumber").val();

		// For every word
		for (var i = 0; i < words.length; i++) {
			// Generate random number
			var random = Math.random() * 100;
			// Randomly choose to include words based on percentage
			if (random < percent) {
				output += words[i] + ' ';
				outputWordCount++;
			}
		}

		// Var to keep track of actual percentage of words showing
		var actualPercent = (outputWordCount / words.length * 100).toFixed(2);

		// console.log("Cutup Length:" + outputWordCount);
		// console.log("Cutup Output: " + output);

		// If output is empty then there is nothing to display so notify user and return
		if (output.length == 0) {
			console.log("Output is empty");
			$("#outputError").show();
			return;
		}

		// Current cutup's ID
		var cutupID = "cutup" + cutupNum;

		// Create new string to store formatted output with button
		var formattedOutput =
			"<div class=\"output\">" +
				"<button" +
					" class=\"btnClipboard\"" +
					" data-clipboard-action=\"copy\"" +
					" data-clipboard-target=\"#cutup" + cutupNum + "\"" +
				">" +
					"Copy Text " + cutupNum +
				"</button>" +
				"Word Count: " + outputWordCount + "/" + words.length + " " +
				"Percentage Used: " + actualPercent + "%" +
				"<textarea readonly rows=\"8\" class=\"cutupTextAreas\" id=\"" + cutupID + "\">" +
					// Adding output later
				"</textarea>" +
			"</div>"
		;

		// Add formattedOutput to HTML
		$("#outputDiv").prepend(formattedOutput);

		// Setting current cutup text - doing it here so input is "sanitized" instead of inside formattedOutput
		$("#" + cutupID).text(output);

		// Increment number of cutups output
		cutupNum++;
	});
});

// Function to shuffle an array
// From: https://github.com/Daplie/knuth-shuffle
function shuffle(array) {
	var currentIndex = array.length, temporaryValue, randomIndex;

	// While there remain elements to shuffle...
	while (0 !== currentIndex) {
		// Pick a remaining element...
		randomIndex = Math.floor(Math.random() * currentIndex);
		currentIndex -= 1;

		// And swap it with the current element.
		temporaryValue = array[currentIndex];
		array[currentIndex] = array[randomIndex];
		array[randomIndex] = temporaryValue;
		}
	return array;
}
