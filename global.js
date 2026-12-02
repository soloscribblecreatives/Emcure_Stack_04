var arrSurveyQuestions = {
   2: "Efnocar contains Efonidipine which is India's 1st & only Dual L &T Calcium Channel Blocker with an excellent profile ? State True or False",

   3: "When it comes to Heart Care, which brand comes to your mind first?"
};
/*Code by android developers start here*/
var startLoc = null;
//var contentName = '152';
//step 1:-
var contentName = parseInt(localStorage.getItem("currentbrand"));
var currentContentId  = parseInt(localStorage.getItem('currentcontent'));
//ends
var currentContentNSlide ='';

//custom slides changes begins here....

//console.log("+++++currentContentId+++++++"+currentContentId+"+++++++contentName+++++++"+contentName);
	if (typeof(localStorage.getItem("currentcustomslideflag"))!='undefined' &&  localStorage.getItem("currentcustomslideflag") =='true'){
		var custcomslideid1=parseInt(localStorage.getItem("currentcontentcustomslideId"));
		//step 2:

		currentContentNSlide = currentContentId+"_"+contentName+"_"+custcomslideid1;
		//step 2 ends here
		localStorage.setItem("current",currentContentNSlide);
		localStorage.setItem("currentslide",custcomslideid1);

	}else{
		//step 3 :
		currentContentNSlide = currentContentId+"_"+contentName+"_"+'1';
		//step 3 ends here
		localStorage.setItem("current",currentContentNSlide);
		localStorage.setItem("currentslide",'1');
	}
checkClickThrough();

document.getElementById("main_content").addEventListener("touchmove", touchHandler, false);
document.getElementById("main_content").addEventListener("touchstart", touchHandler, false);
function touchHandler(e) {

	if (e.type == "touchstart") {

			 if( e.touches.length == 1 ) { // one finger touch
			 	var touch = e.touches[ 0 ];
			 	startLoc = { x : touch.pageX, y : touch.pageY };
			 }

			} else if (e.type == "touchmove") {
				if( startLoc ) {
					var touch = e.touches[ 0 ];

					if( Math.abs( startLoc.x - touch.pageX ) > Math.abs( startLoc.y - touch.pageY ) )
					{
						e.preventDefault();
					}
					startLoc = null;
				}

			}
		}
		/*Code by android developers ends here*/
		$(document).ready(function(){

			var ua = navigator.userAgent;
	//var event = "touchstart";
	var event = (ua.match(/Ipad/i)) ? "touchstart" : "click";


	$(".left_arrow").click(function(event) {
		go_nav('b');
	});

	$(".right_arrow").click(function(event) {
		go_nav('f');
	});

	$(".slides").click(function(){
		var slideNum =	$(this).index()+1;
		console.log(slideNum);
		open_page("",slideNum);

	});

	$(".reference").removeClass("active");

	$('.reference').on('swipeleft swiperight', function(event) {
		event.stopPropagation();
	});

	$(".box_btn").bind("click",function(){
		$(".reference").toggleClass("active");
	});

	currentSlide();

		$("#main_content").swipe({
	   swipeLeft:function(event, direction, distance, duration, fingerCount) {
          if (swipeLocked[$("#wrapper").attr("rel")]) { return; }
		  //step 4:-
		console.log("swipeleft"+localStorage.getItem("currentslide"));
		localStorage.setItem("previousslide",localStorage.getItem("currentslide"));
		//step 4 ends here
		
		//alert("swipeleft");
		//myconsole("swipeleft");
		var page_id =  parseInt($("#wrapper").attr("rel"));
		//alert("swipeleft"+page_id);
		var last_page_id = $(".slides").length;
		var slide_jumper_open = $(".reference").hasClass("active");
		if(page_id == last_page_id+1)	{
			return
		} else{
			go_nav('f');
		}
	  },

	  swipeRight:function(event, direction, distance, duration, fingerCount) {
          if (swipeLocked[$("#wrapper").attr("rel")]) { return; }
		  //step 5:-
		console.log("swiperight"+localStorage.getItem("currentslide"));
		localStorage.setItem("previousslide",localStorage.getItem("currentslide"));
		//step 5 ends here 
		
			//alert("swiperight");
		//myconsole("swiperight");
		var page_id =  parseInt($("#wrapper").attr("rel"));
		var slide_jumper_open = $(".reference").hasClass("active");

		if(page_id == 0){
			//console.log("First Slide");
			//myconsole("First Slide");
			return
		} else {
			go_nav('b');
		}

	  } ,

        //Default is 75px, set to 0 for demo so any distance triggers swipe
         threshold:0
	});


});

//step 6:-
function toCaptureTime(page_id){
	var currentSlideNo = page_id;
	var startTime = Date.now();
	
	//alert("===currentSlideNo===="+currentSlideNo);
	//alert("===startTime===="+startTime);
	var temp = localStorage.getItem(currentContentId+"_"+contentName+"_slideNo_"+currentSlideNo);
	if(temp == null){
		if (currentSlideNo!=0){
			localStorage.setItem(currentContentId+"_"+contentName+"_slideNo_"+currentSlideNo ,startTime);
			var startTimeInDBFormat = currentTimeInDatabaseFormat();
			localStorage.setItem(currentContentId+"_"+contentName+"_StartTime_"+currentSlideNo ,startTimeInDBFormat);
		}
}
else{
	var existingTime = localStorage.getItem(currentContentId+"_"+contentName+"_slideNo_"+currentSlideNo);
	var newTime = Date.now();
	var newSlideTime = (newTime - existingTime);
	var endTimeInDBFormat = currentTimeInDatabaseFormat();
    var EndTimeNext = localStorage.getItem(currentContentId+"_"+contentName+"_EndTime_"+currentSlideNo);
		//alert("===newSlideTime===="+newSlideTime);
	//alert("===EndTimeNext===="+EndTimeNext);
    console.log("++++++++EndTimeNext++++++++"+EndTimeNext+"++++++currentContentId+++"+currentContentId+"_"+contentName+"_EndTime_"+currentSlideNo);
   
   if(EndTimeNext == null){
	localStorage.setItem(currentContentId+"_"+contentName+"_totalTime_slideNo_"+currentSlideNo ,(newSlideTime/1000) );
	localStorage.setItem(currentContentId+"_"+contentName+"_EndTime_"+currentSlideNo ,endTimeInDBFormat);
	}

    if (typeof(localStorage.getItem('currentslide'))!='undefined' && localStorage.getItem('currentslide')!='' && localStorage.getItem('currentslide')>= currentSlideNo){
	var nextSlideNo = currentSlideNo;

    }else{
	var nextSlideNo = currentSlideNo + 1 ;
	
 } 
 
	if(nextSlideNo <= 3){//number 3 is number of total slides present
	// alert(nextSlideNo);
	var tempNext = localStorage.getItem(currentContentId+"_"+contentName+"_slideNo_"+nextSlideNo);

		if(tempNext == null){
			
			if (nextSlideNo!=0)	{
				var nextSlideStartTime =  Date.now();
				localStorage.setItem(currentContentId+"_"+contentName+"_slideNo_"+nextSlideNo ,nextSlideStartTime);
				localStorage.setItem(currentContentId+"_"+contentName+"_totalTime_slideNo_"+nextSlideNo ,0);
				var startTimeNextInDBFormat = currentTimeInDatabaseFormat();
				localStorage.setItem(currentContentId+"_"+contentName+"_StartTime_"+nextSlideNo ,startTimeNextInDBFormat);
			}
		}
	}
}

}
//step ends..

function go_nav(direction) {
var page_id =  parseInt($("#wrapper").attr("rel"));
			
		
var flag=0;
if(direction == 'b') {


	if(page_id >= 0){
		page_id = page_id - 1;
		//alert(page_id);
		//console.log(page_id);
		if(page_id == 0){
            flag=2;
        }
	}
	 if(flag == 2){
        localStorage.setItem("gotoNextPrevBrand" ,2);//if one than next if 2 than prev
        //flag == 0;
		var objectData={

         "gotoNextPrevBrand": localStorage.getItem("gotoNextPrevBrand"),
          "previousslide": localStorage.getItem("previousslide"),
         "slideId": page_id
         };
  var params = {
  "query" : objectData,
  "type" : "brandNavigation",
  "callback" : "checkLastPgFn"
  };

	setTimeout(function () {
        if (
          window.messageHandler &&
          typeof window.messageHandler.postMessage === "function"
        ) {
          window.messageHandler.postMessage(JSON.stringify(params));
        }
      }, 0); //pageswipe //pageswipe //pageswipe
	
		//window.location = "js-call:" + "1" + ":" + encodeURIComponent(JSON.stringify({query:'NODATA', type:'brandNavigation', callback:'checkLastPgFn'}));
    }else{
        localStorage.setItem("gotoNextPrevBrand" ,0);
		var objectData={

         "gotoNextPrevBrand": localStorage.getItem("gotoNextPrevBrand"),
          "previousslide": localStorage.getItem("previousslide"),
         "slideId": page_id
         };
  var params = {
  "query" : objectData,
  "type" : "brandNavigation",
  "callback" : "checkLastPgFn"
  };

	setTimeout(function () {
        if (
          window.messageHandler &&
          typeof window.messageHandler.postMessage === "function"
        ) {
          window.messageHandler.postMessage(JSON.stringify(params));
        }
      }, 0); //pageswipe //pageswipe //pageswipe
	}
	
}else {
	
	if(page_id <= 3){
		page_id = page_id + 1;
		//alert(page_id);
		if(page_id == 4){
            flag=1;
        }
	}
	    if(flag == 1){
        localStorage.setItem("gotoNextPrevBrand" ,1);//if one than next if 2 than prev
         flag == 0;
		 var objectData={

         "gotoNextPrevBrand": localStorage.getItem("gotoNextPrevBrand"),
          "previousslide": localStorage.getItem("previousslide"),
         "slideId": page_id
         };
  var params = {
  "query" : objectData,
  "type" : "brandNavigation",
  "callback" : "checkLastPgFn"
  };


	setTimeout(function () {
        if (
          window.messageHandler &&
          typeof window.messageHandler.postMessage === "function"
        ) {
          window.messageHandler.postMessage(JSON.stringify(params));
        }
      }, 0); //pageswipe //pageswipe //pageswipe
		 //window.location = "js-call:" + "1" + ":" + encodeURIComponent(JSON.stringify({query:'NODATA', type:'brandNavigation', callback:'checkLastPgFn'}));
    }else{
        localStorage.setItem("gotoNextPrevBrand" ,0);
		var objectData={

         "gotoNextPrevBrand": localStorage.getItem("gotoNextPrevBrand"),
          "previousslide": localStorage.getItem("previousslide"),
         "slideId": page_id
         };
  var params = {
  "query" : objectData,
  "type" : "brandNavigation",
  "callback" : "checkLastPgFn"
  };

	setTimeout(function () {
        if (
          window.messageHandler &&
          typeof window.messageHandler.postMessage === "function"
        ) {
          window.messageHandler.postMessage(JSON.stringify(params));
        }
      }, 0); //pageswipe //pageswipe //pageswipe
  
    }


}



$("#wrapper").attr("rel",page_id);

var content="";
if(flag==0){
renderRepforceSlide(page_id);
}
	//console.log("pg : "+page_id);
	if(page_id==4){
		/* $(".box2").click(function(event) {
			open_page("",5)
		});
		$(".box3").click(function(event) {
			open_page("",6)
		});
		$(".box4").click(function(event) {
	 		open_page("",7)
	 	});
		$(".box5").click(function(event) {
	 		open_page("",8)
	 	});
		$(".box6").click(function(event) {
	 		open_page("",9)
	 	});
		$(".box7").click(function(event) {
	 		open_page("",10)
	 	});
		$(".box8").click(function(event) {
	 		open_page("",11)
	 	}); */
		
	}
	 checkClickThrough(page_id);
}

// HEALTH BEATS: PER-SLIDE SWIPE LOCK. Set a slide to false to enable its swipe.
var swipeLocked = { 1: true, 2: true, 3: true };
var initHealthBeatsSlide;
var disposeHealthBeatsSlide;
function renderRepforceSlide(pageId) {
    if (disposeHealthBeatsSlide) { disposeHealthBeatsSlide(); }
    disposeHealthBeatsSlide = null;
    initHealthBeatsSlide = null;
    var pg_content = set_pg_content(Number(pageId));
    $("#main_content").html(pg_content);
    // TouchSwipe alone is toggled. The bucket receives its own touch events.
    $("#main_content").swipe(swipeLocked[pageId] ? "disable" : "enable");
    if (initHealthBeatsSlide) { disposeHealthBeatsSlide = initHealthBeatsSlide(); }
}

function advanceHealthBeatsSlide() {
    var from = Number($("#wrapper").attr("rel"));
    localStorage.setItem("previousslide", from);
    toCaptureTime(from);
    localStorage.setItem("currentslide", from + 1);
    currentContentNSlide = currentContentId + "_" + contentName + "_" + (from + 1);
    localStorage.setItem("current", currentContentNSlide);
    go_nav('f'); // Existing brandNavigation bridge and checkClickThrough(destination).
    if (!localStorage.getItem(currentContentId + "_" + contentName + "_slideNo_" + (from + 1))) {
        toCaptureTime(from + 1);
    }
}

function set_pg_content(pg_id){
$(".reference").removeClass("active");
currentSlide();
var selectedContentPath='';
switch(pg_id){
	case 1:
        // Loaded once by index.html. Initialize this slide after its DOM is inserted.
        initHealthBeatsSlide = mountHealthBeatsRegistration;
        content = `<link rel="stylesheet" href="slide1/slide1.css" media="screen">
<div id="beatsHost">
  <main class="registration board" id="registration">
    <header class="mast"><span class="logo" aria-hidden="true">♥</span><strong>Health Beats</strong><span class="mast-end">DOCTOR ENGAGEMENT ACTIVITY</span></header>
    <div class="layout">
      <section class="brief">
        <p class="label"><i></i> TIMED ARCADE CHALLENGE</p>
        <h1>Catch the<br><span class="accent">health beats.</span></h1>
        <p class="intro">Slide your bucket left and right. Catch the falling hearts before the clock runs out.</p>
        <div class="monitor" aria-hidden="true">
          <div class="monitor-label"><span>ECG SIMULATION</span><span>LEAD II</span></div>
          <div class="wave"></div>
        </div>
        <h2 class="key-title">Every beat counts</h2>
        <div class="legend"><span><b class="heart red" aria-hidden="true"></b> Red <strong id="redPoints">+10</strong></span><span><b class="heart pink" aria-hidden="true"></b> Pink <strong id="pinkPoints">+20</strong></span><span><b class="heart gold" aria-hidden="true"></b> Gold <strong id="goldPoints">+50</strong></span></div>
      </section>
      <section class="entry">
        <p class="label">PLAYER REGISTRATION</p>
        <h2>Before you play</h2>
        <p class="sub">Complete all three fields to begin.</p>
        <form id="entryForm">
          <label for="doctorName">Doctor Name</label>
          <input id="doctorName" required maxlength="80" placeholder="Enter doctor’s name">
          <label for="specialty">Speciality</label>
          <select id="specialty" required>
            <option value="" disabled selected>Select speciality</option>
            <option>Cardiologist</option>
            <option>Consulting Physician</option>
            <option>Diabetologist</option>
            <option>Endocrinologist</option>
            <option>Others</option>
          </select>
          <label for="location">Location (Town Name)</label>
          <input id="location" required maxlength="100" placeholder="e.g. Panaji">
          <p id="entryError" role="alert"></p>
          <button class="primary" id="start" disabled>Start challenge <span>→</span></button>
        </form>
      </section>
    </div>
    <footer><span>SIMULATED ECG · FOR ENGAGEMENT ONLY</span><strong><span id="duration"></span> seconds per round</strong></footer>
  </main>
  <!-- Replace the local ECG audio file to change the music. Start plays it directly from the user gesture. -->
  <audio id="music" src="slide2/audio/ecg-monitor.wav" preload="auto" loop></audio>
</div>`;
        break;
	case 2:
        // Loaded once by index.html. Initialize this slide after its DOM is inserted.
        initHealthBeatsSlide = mountHealthBeatsGame;
        content = `<link rel="stylesheet" href="slide2/slide2.css" media="screen">
<div id="beatsHost">
  <div id="fit"><main class="stage" id="stage">
    <header class="mast"><span class="logo" aria-hidden="true">♥</span><strong>Health Beats</strong><span class="mast-end">DOCTOR ENGAGEMENT ACTIVITY</span></header>
    <section id="play" aria-label="Catch the health beats">
      <!-- Full-resolution logical canvas. CSS scales the entire stage uniformly. -->
      <div class="canvas-window"><canvas id="arena" width="1080" height="810" tabindex="0" aria-label="Slide the bucket with touch, mouse or left and right arrow keys.">Your browser needs HTML5 canvas.</canvas></div>
      <div class="game-heading"><h1>Catch the <span class="accent">health beats.</span></h1><button id="sound" aria-pressed="true">Sound on</button></div>
      <div class="hud">
        <div><span>ROUND SCORE</span><strong id="score">0</strong></div>
        <div><span>BEATS CAUGHT</span><strong id="caught">0</strong></div>
        <div class="timer"><span>TIME LEFT</span><strong id="time">00:30</strong></div>
      </div>
      <div class="arena-tag">ECG &nbsp; / &nbsp; LEAD II</div>
      <p class="game-note">Slide anywhere on the monitor to move your bucket. <b>← &nbsp; →</b> Arrow keys also work.</p>
    </section>
    <section id="beatQuiz" role="dialog" aria-modal="true" aria-labelledby="beatQuestion" hidden>
      <div class="quiz-card">
        <p class="label">HEALTH BEATS · KNOWLEDGE CHECK</p>
        <form id="quizForm">
          <h2 id="beatQuestion" tabindex="-1">Efnocar contains Efonidipine which is India's 1st &amp; only Dual L &amp;T Calcium Channel Blocker with an excellent profile ? State True or False</h2>
          <fieldset aria-labelledby="beatQuestion">
            <label><input type="radio" name="beatAnswer" value="True" required> True</label>
            <label><input type="radio" name="beatAnswer" value="False" required> False</label>
          </fieldset>
          <button class="primary" id="quizSubmit" disabled>Submit response</button>
        </form>
        <div id="quizFeedback" role="status" tabindex="-1" hidden>
          <h2 id="quizVerdict"></h2><p id="quizReward"></p>
        </div>
      </div>
    </section>
    <section id="results" hidden aria-labelledby="resultTitle">
      <div class="result-head"><p class="label">CHALLENGE COMPLETE</p><h1 id="resultTitle" tabindex="-1">Round <span class="accent">summary.</span></h1></div>
      <div class="summary">
        <div class="meter">
          <svg viewBox="0 0 200 200" aria-hidden="true"><circle class="track" cx="100" cy="100" r="85"/><circle id="arc" cx="100" cy="100" r="85"/></svg>
          <div><span>FINAL SCORE</span><strong id="total">0</strong><small>points</small></div>
        </div>
        <div class="stats">
          <div><strong id="collected">0</strong><span>Beats collected</span></div>
          <div><strong id="bonuses">0</strong><span>Golden bonuses</span></div>
          <div><strong id="misses">0</strong><span>Missed beats</span></div>
          <div><strong id="combo">0</strong><span>Best combo</span></div>
        </div>
      </div>
      <p id="saveStatus" role="status"></p>
      <div class="actions"><button class="primary" id="proceed">Proceed <span>→</span></button><button id="again">Play again ↻</button></div>
    </section>
  </main></div>
  <canvas id="gridBitmap" width="1080" height="810" hidden aria-hidden="true"></canvas>
</div>`;
        break;
	case 3:
	content='<link rel="stylesheet" type="text/css" href="slide3/slide3.css" media="screen"/><div class="s1"><img src="slide3/s1.png" width="1080" height="810"/></div><div class="p1"><img src="slide1/radio.png"></div><div class="p2"><img src="slide1/radio.png"></div><div class="p3"><img src="slide1/radio.png"></div><div class="p4"><img src="slide1/radio.png"></div><div class="p5"><img src="slide1/radio.png"></div><div class="p6"><img src="slide1/radio.png"></div><div class="p7"><img src="slide1/radio.png"></div><div class="p8"><img src="slide1/radio.png"></div><div class="s2"><img src="slide3/s2.png"></div><div class="s3"><img src="slide3/s3.png"></div>';
	break;
}

return content;

}

function showDiv() {
   document.getElementById('welcomeDiv').style.display = "block";
}
function showDiv2() {
   document.getElementById('welcomeDiv2').style.display = "block";
}

function open_page(url,page_id){
	count3=2;
    count4=0;
	if (typeof(localStorage.getItem("currentslide"))!='undefined'){
		//to checked previous slide has god end time...
		var slideid=localStorage.getItem("currentslide");
		toCaptureTime(slideid);	
	}

	// toCaptureTime(page_id);
	 localStorage.setItem("currentslide",page_id);
	 currentContentNSlide = currentContentId+"_"+contentName+"_"+page_id;
	 localStorage.setItem("current",currentContentNSlide);
	//step 10 ends here
	 $("#wrapper").attr("rel",page_id);
	 var content="";
	 renderRepforceSlide(page_id);

	/*  if(page_id==4){
		$(".box2").click(function(event) {
			open_page("",5)
		});
		$(".box3").click(function(event) {
			open_page("",6)
		});
		$(".box4").click(function(event) {
	 		open_page("",7)
	 	});
		$(".box5").click(function(event) {
	 		open_page("",8)
	 	});
		$(".box6").click(function(event) {
	 		open_page("",9)
	 	});
		$(".box7").click(function(event) {
	 		open_page("",10)
	 	});
		$(".box8").click(function(event) {
	 		open_page("",11)
	 	});
	 } */
	  checkClickThrough(page_id);
	}
var count3=2,count4=0;

function open_page2(url,page_id,count){
    count1=0;
    count3=page_id+count-2;
    count4=page_id+1;
	 // alert(page_id);
	if (typeof(localStorage.getItem("currentslide"))!='undefined'){
		var slideid=localStorage.getItem("currentslide");
		toCaptureTime(slideid);
	}
    count2=page_id;
    count1=page_id+count-1;

	localStorage.setItem("currentslide",page_id);
	currentContentNSlide = currentContentId+"_"+contentName+"_"+page_id;
	localStorage.setItem("current",currentContentNSlide);

	$("#wrapper").attr("rel",page_id);
	var content="";
	renderRepforceSlide(page_id);
	checkClickThrough(page_id);
}

	function checkClickThrough(page_id){
	var currentslide=localStorage.getItem("currentslide");
	//alert(currentslide);
	document.getElementById("click_through").innerHTML='';

	if(page_id == 3){
		document.getElementById("click_through").innerHTML='<div class="blocker"></div><div class="slide02_inline_wraper" id="buttons">\
		<div id="slide01_question01_choices01" class="control-group">\
			<label class="control control_radio"><div class="lbl_pos"></div><input type="radio" id="slide01_radio01_01" name="checkB01" value="Metpure-XL"/><div class="control_indicator" id="radio01" onclick="select1()"></div></label>\
			<label class="control control_radio"><div class="lbl_pos"></div><input type="radio" id="slide01_radio01_02" name="checkB01" value="Exduo"/><div class="control_indicator" id="radio02" onclick="select2()"></div></label>\
			<label class="control control_radio"><div class="lbl_pos"></div><input type="radio" id="slide01_radio01_03" name="checkB01" value="Temsan-CT"/><div class="control_indicator" id="radio03" onclick="select3()"></div></label>\
			<label class="control control_radio"><div class="lbl_pos"></div><input type="radio" id="slide01_radio01_04" name="checkB01" value="Efnocar"/><div class="control_indicator" id="radio04" onclick="select4()"></div></label>\
			<label class="control control_radio"><div class="lbl_pos"></div><input type="radio" id="slide01_radio01_05" name="checkB01" value="Metpure-Tel"/><div class="control_indicator" id="radio05" onclick="select5()"></div></label>\
			<label class="control control_radio"><div class="lbl_pos"></div><input type="radio" id="slide01_radio01_06" name="checkB01" value="Temsan-AM"/><div class="control_indicator" id="radio06" onclick="select6()"></div></label>\
			<label class="control control_radio"><div class="lbl_pos"></div><input type="radio" id="slide01_radio01_07" name="checkB01" value="Temsan"/><div class="control_indicator" id="radio07" onclick="select7()"></div></label>\
			<label class="control control_radio"><div class="lbl_pos"></div><input type="radio" id="slide01_radio01_08" name="checkB01" value="Temsan-H"/><div class="control_indicator" id="radio08" onclick="select8()"></div></label>\
		</div>\
			<div class="submit_button" onclick="savedata(1,1,3);endTime1(3);hidesubmitonclick();"></div>\
		</div>';
		
		$('#slide01_question01_choices01').delay(10).fadeIn();

		$(document).on("click touchstart", "#slide01_question01_choices01 input[name]", function(){
			if ($("input[name='checkB01']:checked").val()){
				var test = $(this).val();	
			}			
		});

		$(document).on("click", ".submit_button", function(){
			$('.slide01_submit_popup_content').fadeIn();
		});

		$(document).on("click", ".slide01_submit_popup_close_btn_mask", function(){
			$('.slide01_submit_popup_content').fadeOut();
		});
	}

}

	function checkBtns(refNum){
		switch(refNum){
		case 1:
		open_page('',1); //NA
		break;
		
		}
	}

	function currentSlide(){
		var curr_id =  parseInt($("#wrapper").attr("rel"));
		$(".slides").removeClass("active");
		$(".slides:nth-child("+curr_id+")").addClass("active");
	}

	var ln = 0;
	function myconsole(msg){

		var oldMsg = "</br>"+ln+". "+$("#myconsole").html();
		ln++
		$("#myconsole").html(msg+oldMsg);
	}

function currentTimeInDatabaseFormat(){//to get current time in dd-mm-yyyy hh:mm:ss
	var year = new Date().getFullYear();
	var month = new Date().getMonth();
		month = parseInt(month)+1;
	if(month.toString().length==1){
		month="0"+month;
	}

	var date = new Date().getDate();
	if(date.toString().length==1){
		date="0"+date;
	}

	var hour = new Date().getHours();
	if(hour.toString().length==1){
		hour="0"+hour;
	}

	var minutes = new Date().getMinutes();
	if(minutes.toString().length==1){
		minutes="0"+minutes;
	}

	var seconds = new Date().getSeconds();
	if(seconds.toString().length==1){
		seconds="0"+seconds;
	}

	var duration= year+"-"+month+"-"+date+"-"+hour + ":" + minutes + ":" + seconds;
	return duration;
}

// new js

$(document).ready(function(){
	$('body').on('click','.touchbtn',function(){
		$('.right_arrow').trigger( "click" );
	})

	$(document).on('click','.btnshow',function(){
//alert('hi')
		$('.touchbtn').css("display","block");
	})
})


/*--------------------- animation javascript -----------------------*/


function closewindowslide(currentslide)
{
	toCaptureTime(currentslide);
}
function endTime1(currentSlideNo){
		var existingTime = localStorage.getItem(currentContentId+"_"+contentName+"_slideNo_"+currentSlideNo);
		var newTime = Date.now();
		var newSlideTime = (newTime - existingTime);
		localStorage.setItem(currentContentId+"_"+contentName+"_totalTime_slideNo_"+currentSlideNo ,(newSlideTime/1000) );
		var endTimeInDBFormat = currentTimeInDatabaseFormat();
		localStorage.setItem(currentContentId+"_"+contentName+"_EndTime_"+currentSlideNo ,endTimeInDBFormat);

}

function hidesubmitonclick()
{
	$('.submit_button').css({
		"pointer-events": "none",
		"opacity": "0.5"
	});
	$('.s2').css("display","block");
	$('.s3').css("display","block");
	goRight();
}

function goRight() {
	setTimeout(function(){
		go_nav('f');
	}, 3000);
}

function selectOption(num) {
    $('.p1, .p2, .p3, .p4, .p5, .p6, .p7, .p8').css("display","none");
    $('.p' + num).css("display","block");
    $('.submit_button').css("display","block");
}

function select1() { selectOption(1); }
function select2() { selectOption(2); }
function select3() { selectOption(3); }
function select4() { selectOption(4); }
function select5() { selectOption(5); }
function select6() { selectOption(6); }
function select7() { selectOption(7); }
function select8() { selectOption(8); }

function savedata(answer,type,questionNumber) {
    // Slide 2 submits its quiz answer and stays in the game. Slide 3 uses the survey controls.
    var selector = questionNumber == 2 ? '#quizForm input[name="beatAnswer"]:checked' :
        'input[name="checkB01"]:checked';
    var selected = document.querySelector(selector);
    if (!selected) { return; }
    var varanswer = selected.value;
    if (questionNumber == 3) {
        $('#radio01, #radio02, #radio03, #radio04, #radio05, #radio06, #radio07, #radio08, .submit_button').hide();
    }
	var question = arrSurveyQuestions[questionNumber];
	//localStorage.setItem("surveyQuestion_"+currentContentId+"_"+contentName+"_"+questionNumber,question);
	//localStorage.setItem("surveyAnswer_"+currentContentId+"_"+contentName+"_"+questionNumber,varanswer);
	//alert(question+varanswer);
	
	
	var objectData = {
		"gotoNextPrevBrand": localStorage.getItem("gotoNextPrevBrand"),
		"previousslide": localStorage.getItem("previousslide"),
		"slideId": $("#wrapper").attr("rel"),
		"data": JSON.stringify({ question: question, answer: varanswer })
	};
	var params = {
		"query": objectData,
		"type": "additionalInfo",
		"callback": "checkLastPgFn"
	};

	setTimeout(function () {
        if (
          window.messageHandler &&
          typeof window.messageHandler.postMessage === "function"
        ) {
          window.messageHandler.postMessage(JSON.stringify(params));
        }
      }, 0); //pageswipe //pageswipe 
}