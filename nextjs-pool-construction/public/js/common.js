/**
* set csrf token in header
*/
$(document).ready(function () {
    "use strict";
    //Remove toaster message
    $(document).on('click', '.tp_close_icon', function () {
        $(document).find('#msg-toast').html("");
    })



    //show hide password
    $(".toggle-password").click(function () {
        var eyeslash = ASSET_URL + 'assets/images/auth/password.svg';
        var eye = ASSET_URL + 'assets/images/auth/eye.svg';
        var input = $(this).siblings('input');
        if (input.attr("type") == "password") {
            input.attr("type", "text");
            $(this).attr('src', eye);
        } else {
            input.attr("type", "password");
            $(this).attr('src', eyeslash);
        }
    });


    $(document).on('keydown', '#faqsearch', function () {
        var keyword = $('#faqsearch').val().toLowerCase();
        $('.accordion-item').each(function () {
            var text = $(this).text().toLowerCase();
            if (text.includes(keyword)) {
                $(this).show();
            } else {
                $(this).hide();
            }
        });
    });

    $("#newsletter_submit_btn").click(function () {
        const email = $("#newletter_email").val();
        if (!email) {
            error_message("Please enter your email");
            return;
        }
        $('#recaptcha-container').removeClass('d-none');
        grecaptcha.execute(recaptchaWidgetId); // this triggers the invisible captcha
    });

    $("#newsletter_form").submit(function (e) {
        e.preventDefault();
    });

    //  $('.searchInputsuggestions').on('keyup', function () {
    //     let query = $(this).val();
    //     var _this = $(this);

    //     if (query.length < 2) {
    //         _this.closest('.searchSuggestions').empty().hide();
    //         return;
    //     }

    //     $.ajax({
    //         url: BASE_URL + 'search-suggestions',
    //         type: "GET",
    //         data: {
    //             search_text: query
    //         },
    //         success: function (res) {
    //             let suggestions = res.data;
    //             let html = '';

    //             suggestions.forEach(item => {
    //                 html +=
    //                     `<div class="suggestion-item"><a href="/search?tag=${encodeURIComponent(item)}">${item}</a></div>`;
    //             });

    //             _this.closest('.searchSuggestions').html(html).show();
    //         }
    //     });
    // });


    let debounceTimer;

    $('.searchInputsuggestions').on('keyup', function () {
        clearTimeout(debounceTimer);
        const _this = $(this);
        const query = _this.val().trim();

        debounceTimer = setTimeout(function () {
            const suggestionBox = _this.siblings('.searchSuggestions');

            if (query.length < 2) {
                suggestionBox.empty().hide();
                return;
            }

            $.ajax({
                url: BASE_URL + 'search-suggestions',
                type: "GET",
                data: {
                    search_text: query
                },
                success: function (res) {
                    if (res.data.length > 0) {
                        let html = '';

                        res.data.forEach(item => {
                            html += `
                                <div class="suggestion-item">
                                    <a href="/search?tag=${encodeURIComponent(item)}">${item}</a>
                                </div>`;
                        });

                        suggestionBox.html(html).show();
                    } else {
                        suggestionBox.empty().hide();
                    }
                },
                error: function () {
                    suggestionBox.empty().hide();
                }
            });
        }, 300); // 300ms debounce
    });


    // Close suggestions on click outside
    $(document).on('click', function (e) {
        if (!$(e.target).closest('.temp_input').length) {
            $('.searchSuggestions').empty().hide();
        }
    });

});

let recaptchaWidgetId = null;

function onloadCallback() {
    // Render invisible reCAPTCHA dynamically
    recaptchaWidgetId = grecaptcha.render('recaptcha-container', {
        'sitekey': '6LfBRDIrAAAAAC1fSrj9TPFM_hUQs9bbOwkzvvLy',
        // 'size': 'invisible',
        'callback': onNewsletterCaptchaSuccess
    });
}

function onNewsletterCaptchaSuccess(token) {
    $('#recaptcha-container').addClass('d-none');
    var postData = $('#newsletter_form').serializeArray();
    add_update_details('newsletter_form', postData, 0);
}

function success_message(msg = "", url = "", refresh_status = 1) {
    if (msg) {
        iziToast.success({
            title: 'Success',
            message: msg,
            position: 'topRight',
            zindex: 9999999999,
            timeout: 3000,
            transitionIn: 'bounceInRight',
            transitionOut: 'fadeOutUp',
            backgroundColor: '#30D074',
            titleColor: '#fff',
            messageColor: '#f9f9f9',
            icon: 'fa fa-check-circle',
            iconColor: '#fff',
            progressBar: true,
            progressBarColor: '#fff',
            close: true,
            onOpened: function () {
                if (refresh_status == 1) {
                    setTimeout(function () {
                        if (url) {
                            window.location.href = url;
                        } else {
                            window.location.reload();
                        }
                    }, 1000);
                }
            }
        });
    } else {
        if (url) {
            window.location.href = url;
        }
    }
}

function error_message(msg, url = "") {
    iziToast.error({
        title: 'Error',
        message: msg,
        position: 'topRight',
        zindex: 9999999999,
        timeout: 4000,
        transitionIn: 'bounceInRight',
        transitionOut: 'fadeOutUp',
        backgroundColor: '#f44336',
        titleColor: '#fff',
        messageColor: '#fff',
        icon: 'fa fa-times-circle',
        iconColor: '#fff',
        progressBar: true,
        progressBarColor: '#fff',
        close: true,
        onOpened: function () {
            if (url !== "") {
                setTimeout(function () {
                    window.location.href = url;
                }, 1500);
            }
        }
    });
}


//Common add update function 
function add_update_details(form_id, postData = "", refresh_status = 1) {
    var url = $('#' + form_id).attr('action');
    let form_btn_id = form_id + '_btn';
    $(document).find('#' + form_btn_id).buttonLoader('start');
    $(document).find('#' + form_btn_id).prop('disabled', true);

    $.ajax({
        url: url,
        type: 'POST',
        dataType: 'JSON',
        data: postData,
        cache: false,
        success: function (response) {
            $('#' + form_btn_id).prop('disabled', false);
            $('#' + form_btn_id).buttonLoader('stop');
            var responseJSON = response;

            if (refresh_status == 0) {
                $('#' + form_id).find("input").val("");
                $('#' + form_id).find("textarea").val("");
            }

            if (responseJSON.status == true) {
                success_message(responseJSON.msg, responseJSON.url, refresh_status);
            }
            else {
                error_message(responseJSON.msg);
            }

        },
        error: function (response) {
            $('#' + form_btn_id).prop('disabled', false);
            $('#' + form_btn_id).buttonLoader('stop');
            var responseJSON = response.responseJSON;
            if (responseJSON.status == true) {
                success_message(responseJSON.msg);
            }
            else {
                error_message(responseJSON.msg);
            }
        }
    });
}
//Coupon Submit 
function couponCodeApply(form_id) {
    $(document).find('#' + form_id).validate({
        rules: {
            coupon_code: {
                required: true,
            },
        },
        messages: {
            coupon_code: {
                required: 'Please Enter Discount Code.',
            },
        },
        submitHandler: function (form) {
            var postData = $('#' + form_id).serializeArray();
            add_update_details(form_id, postData, 1);
        }
    });
}

/**
* add to wishlist common function
*/
function addtoWishlist(slug, btn = null, reload = 0) {
    var _url = BASE_URL + "cart/add-to-wishlist";

    $.ajax({
        url: _url,
        type: 'POST',
        dataType: 'JSON',
        data: { 'slug': slug },
        success: function (response) {
            if (btn) {
                const $btn = $(btn);
                const $icon = $btn.find('i');

                if (response.status === 'added') {
                    $btn.addClass('active');
                    $icon.addClass('active heart-animate');

                    setTimeout(() => $icon.removeClass('heart-animate'), 400);
                } else if (response.status === 'removed') {
                    $btn.removeClass('active');
                    $icon.removeClass('active')
                    // .addClass('heart-animate');

                    // setTimeout(() => $icon.removeClass('heart-animate'), 400);
                }
                if (reload == 1) {
                    window.location.reload();
                }
                // success_message(response.msg, '', reload); // optional toast/snackbar
            }
        },
        error: function (response) {
            var responseJSON = response.responseJSON;
            error_message(responseJSON.msg);
        }
    });
}



function isInView(id) {
    var $el = $('#' + id);

    if ($el.length === 0) return false;

    var windowTop = $(window).scrollTop();
    var windowBottom = windowTop + $(window).height();

    var elTop = $el.offset().top;
    var elBottom = elTop + $el.height();

    // Check if element is in view and not already loaded
    var isVisible = elTop < windowBottom - ($el.height() / 2);
    var notLoadedYet = $el.attr("data-visible") !== "true";

    return isVisible && notLoadedYet;
}

function markAsLoaded(id) {
    $('#' + id).attr('data-visible', 'true');
}

function loadSwiperSectionProducts(section, swiperWrapperId, swiperInstanceVarName, limit = 10, productId = 0) {
    const $wrapper = $('#' + swiperWrapperId);

    $.ajax({
        url: BASE_URL + 'ajax/home-slider-products',
        data: { section: section, limit: limit, productId: productId},
        success: function (response) {
            $wrapper.html(response.html);

            // If swiper already initialized, destroy and recreate
            if (window[swiperInstanceVarName]) {
                window[swiperInstanceVarName].destroy(true, true);
            }

            // Re-initialize swiper
            window[swiperInstanceVarName] = new Swiper(`#${swiperInstanceVarName}Container`, {
                autoHeight: false,
                spaceBetween: 30,
                slidesPerView: 5,
                loop: true,
                speed: 2500,
                autoplay: true,
                autoplay: {
                    delay: 2500,
                },
                centeredSlides: false,
                navigation: {
                    nextEl: '.swiper-button-next',
                    prevEl: '.swiper-button-prev',
                },
                pagination: {
                    el: '.swiperPagination',
                    clickable: true,
                },
                breakpoints: {
                    0: {
                        slidesPerView: 1,
                        spaceBetween: 10,
                    },
                    481: {
                        slidesPerView: 2,
                        spaceBetween: 15,
                    },
                    768: {
                        slidesPerView: 3,
                        spaceBetween: 20,
                    },
                    1200: {
                        slidesPerView: 4,
                        spaceBetween: 30,
                    },
                    1400: {
                        slidesPerView: 5,
                        spaceBetween: 30,
                    },
                }
            });
        },
        error: function () {
            $wrapper.html('<div class="swiper-slide"><p class="text-danger">Failed to load products.</p></div>');
        }
    });
}


// Set cookie function
function setCookie(name, value, days = 365) {
    const maxAge = 86400 * days;
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

// Get cookie function
function getCookie(name) {
    const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? decodeURIComponent(match[2]) : null;
}