$(document).ready(function () {

    $('.tempTopbarShowHideBtn').on('click',function(){
        $('body').toggleClass('temp_topbar_hide');
    })


    jQuery(window).on('load', function() {
        $(".temp_preloader").fadeOut();
        $(".temp_spinner").delay(500).fadeOut("slow");
    });

    $('.temp_btn').on('mouseenter', function(e) {
            var parentOffset = $(this).offset(),
            relX = e.pageX - parentOffset.left,
            relY = e.pageY - parentOffset.top;
            $(this).find('span').css({top:relY, left:relX})
        })
        .on('mouseout', function(e) {
            var parentOffset = $(this).offset(),
            relX = e.pageX - parentOffset.left,
            relY = e.pageY - parentOffset.top;
            $(this).find('span').css({top:relY, left:relX})
        });
   
    // Optional: clear previous active state
    function clearActiveStates() {
        $('.temp_topbar_center_content button').removeClass('active');
    }

    // Store selected device view
    function setDeviceView(view) {
        localStorage.setItem('device_view', view); // or use AJAX to store server-side
    }

    $('.tempSmarphoneBtn').on('click', function() {
        clearActiveStates();
        $(this).addClass('active');
        setDeviceView('smartphone');
    });

    $('.tempTabletBtn').on('click', function() {
        clearActiveStates();
        $(this).addClass('active');
        setDeviceView('tablet');
    });

    $('.tempLaptopBtn').on('click', function() {
        clearActiveStates();
        $(this).addClass('active');
        setDeviceView('laptop');
    });

    $('.tempDesktopBtn').on('click', function() {
        clearActiveStates();
        $(this).addClass('active');
        setDeviceView('desktop');
    });

    // Optional: restore last selected device view from localStorage
    const lastView = localStorage.getItem('device_view');
    if (lastView) {
        $('.temp' + capitalizeFirstLetter(lastView) + 'Btn').click();
        updateIframeView(lastView);
    }

    function capitalizeFirstLetter(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }


    function updateIframeView(device) {
        let width;
        switch (device) {
            case 'smartphone':
                width = '480px'; // iPhone X width
                break;
            case 'tablet':
                width = '768px'; // iPad width
                break;
            case 'laptop':
                width = '1024px'; // typical small laptop
                break;
            case 'desktop':
                width = '100%'; // larger desktop
                break;
        }

        $('#templatePreview').css({
            width: width,
            height: '800px' // fixed height, or adjust as needed
        });

        localStorage.setItem('device_view', device);
    }

    $('.tempSmarphoneBtn').on('click', function() {
        updateIframeView('smartphone');
    });

    $('.tempTabletBtn').on('click', function() {
        updateIframeView('tablet');
    });

    $('.tempLaptopBtn').on('click', function() {
        updateIframeView('laptop');
    });

    $('.tempDesktopBtn').on('click', function() {
        updateIframeView('desktop');
    });

    // // Restore last selected view on reload

     // Track page view for Home Page
    if (!sessionStorage.getItem("preview_page_view")) {
        $.post(BASE_URL + "track-page-view", { page_name: "PreviewPage" }, function (response) {
            if (response.success) {
                sessionStorage.setItem("preview_page_view", "true");
            }
        });
    }




});

