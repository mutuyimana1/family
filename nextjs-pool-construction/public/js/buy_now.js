// Global vars
let subtotal = 0;
let coinConversionRate = 100; // 100 coins = $1
let maxCoinPercent = 80; // 80% of subtotal can be paid with coins
let userCoins = window.userCoins || 0;

$(document).ready(function () {
    "use strict";

    $(document).on('click', '.popup_price_license', function () {
        calculateTotalPrice();
        $(".price_license").prop('checked', false);
        $(".popup_price_license:checked").each(function () {
            $('.price_license[value="' + $(this).val() + '"]').prop("checked", true);
        });
    });

    // $(document).on('click', '.addon_services_popup', function () {  
    //     $(".addon_services").prop('checked', false);
    //     $(".addon_services_popup:checked").each(function () {
    //         $('.addon_services[value="' + $(this).val() + '"]').prop("checked", true);
    //     });
    //     calculateTotalPrice();
    // });

    // $(document).on('click', 'a.buynowproduct', function () {
    //     const $this = $(this);
    //     var action = $(this).data('action');
    //     const price =  parseInt(window.productPrice);
    //     const categoryId = parseInt(window.category_id);
    //     const prod_name = window.product_name;
    //     const prod_image = window.prod_image;
    //     const license = $('.price_license:checked').val();
    //     const discount = 10;

    //     $('.temp_product_name').html(prod_name);
    //     $('.temp_bynw_prdct_img img').attr('src', prod_image);
    //     $('.temp_subtotal_amount').html('');
            
    //     $('#action_type').val(action);

    //     // Personal license
    //     $('.personal_product_price').html('$' + window.productPrice);
    //     $('.personal_product_offer_price').html('$' + window.productOfferPrice);
        
    //     // Commercial license
    //     const commercialPrice = price * 3;
    //     const commercialOfferPrice = commercialPrice - (commercialPrice * (discount / 100));
    //     $('.commercial_product_price').html('$' + Math.round(commercialPrice.toFixed(2)));
    //     $('.commercial_product_offer_price').html('$' + Math.round(commercialOfferPrice.toFixed(2)));

    //     // Handle install price for category 2
    //     if (categoryId == 2) {
    //         $('#installs').closest('li').find('h4').html('$19');
    //     }

    //     $('.addonServicesList li').removeClass('active');
    //     $(".addon_services:checked").each(function () {
    //         $('.addonServicesList li[data-id="' + $(this).val() + '"]').addClass('active');
    //     });

    //     // if(!$('.addon_services:checked').length) {
    //     //    $('.addonServicesList li[data-id="1"]').addClass('active');
    //     // }

    //     // Check the current license radio
    //     $('.popup_price_license[value="' + license + '"]').prop("checked", true);

    //     // Trigger price calculation
    //     calculateTotalPrice();

    //     // Show modal
    //     $('#buyNow_modal').modal('show');
    // });


   

    // Checkbox click handler
    $(document).on("change", "#redeemCoinCheckbox", function () {
        updateSubtotal();
    });

    // Buy now popup open
    $(document).on("click", "a.buynowproduct", function () {
        const $this = $(this);
        var action = $(this).data("action");
        const price = parseInt(window.productPrice);
        const categoryId = parseInt(window.category_id);
        const prod_name = window.product_name;
        const prod_image = window.prod_image;
        const license = $(".price_license:checked").val();
        const discount = 10;

        $(".temp_product_name").html(prod_name);
        $(".temp_bynw_prdct_img img").attr("src", prod_image);
        $(".temp_subtotal_amount").html("");

        $("#action_type").val(action);

        // Personal license
        $(".personal_product_price").html("$" + window.productPrice);
        $(".personal_product_offer_price").html("$" + window.productOfferPrice);

        // Commercial license
        const commercialPrice = price * 3;
        const commercialOfferPrice = commercialPrice - (commercialPrice * (discount / 100));
        $(".commercial_product_price").html("$" + Math.round(commercialPrice.toFixed(2)));
        $(".commercial_product_offer_price").html("$" + Math.round(commercialOfferPrice.toFixed(2)));

        // Handle install price for category 2
        if (categoryId == 2) {
            $("#installs").closest("li").find("h4").html("$19");
        }

        $(".addonServicesList li").removeClass("active");
        $(".addon_services:checked").each(function () {
            $('.addonServicesList li[data-id="' + $(this).val() + '"]').addClass("active");
        });

        if(!$('.addon_services:checked').length) {
            $('.addonServicesList li[data-id="1"]').addClass('active');
        }

        // Check the current license radio
        $('.popup_price_license[value="' + license + '"]').prop("checked", true);

        // Reset checkbox
        $("#redeemCoinCheckbox").prop("checked", false);
        $(".redeem_info").hide();

        // Trigger price calculation
        calculateTotalPrice();

        // Show modal
        $("#buyNow_modal").modal("show");
    });



    $(document).on('click', '.cart-action-btn', function () {
        var _this = $(this);
        _this.buttonLoader('start');
        _this.prop('disabled', true);
        var postData = $('#add-to-card-forms').serializeArray();
        postData.push({ name: 'prod_id', value: window.productId });
    
        $.ajax({
            url: BASE_URL + "cart",
            type: 'POST',
            dataType: 'JSON',
            data: postData,
            success: function (response) {
               _this.prop('disabled', false);
               _this.buttonLoader('stop');
               $('#buyNow_modal').modal('hide');
                if (response.status === true) {
                    success_message(response.msg, response.url);
                } else {
                    error_message(response.msg);
                }
            },
            error: function (response) {
               _this.prop('disabled', false);
               _this.buttonLoader('stop');
                var responseJSON = response.responseJSON;
                error_message(responseJSON.msg);
            }
        });
    });


    // Toggle Add/Remove Addon Service
    $(document).on('click', '.addAddonBtn', function() {
        var $li = $(this).closest('li');
        var id = $li.data('id');
        var label = $li.data('label');
        var offer_price = parseFloat($li.data('offer-price'));

        // If active, remove from tempAddOnServices
        if ($li.hasClass('active')) {
            $('.tempAddOnServices li[data-id="' + id + '"]').remove();
            $('.addon_services[value="' + id + '"]').prop("checked", false);
            $li.removeClass('active');
        } else {
            // Else, add to tempAddOnServices and set active
            var html = `
            <li data-id="${id}">
                <p>
                    <svg width="16" height="12" viewBox="0 0 16 12">
                        <path d="M13.8805 0L5.72828 7.58518L2.28063 3.89511L0 6.0385L5.56981 12L16 2.30427L13.8805 0Z"></path>
                    </svg>
                    ${label}
                </p>
                <h4>$${offer_price}</h4>
                <button type="button" class="removeAddonBtn">
                    <img src="${ASSET_URL}assets/images/home_page/cart-close-icon.svg" alt="Remove Icon">
                </button>
                <input type="hidden" name="addon_services[]" value="${id}">
            </li>`;

            $('.tempAddOnServices').append(html);
            $li.addClass('active');
            $('.addon_services[value="' + id + '"]').prop("checked", true);
        }

        calculateTotalPrice();
    });

    // Remove Addon from tempAddOnServices and remove active class from source li
    $(document).on('click', '.removeAddonBtn', function() {
        var $li = $(this).closest('li');
        var id = $li.data('id');

        // Remove the selected li
        $li.remove();

        // Remove active class from original addonServicesList li
        $('.addonServicesList li[data-id="' + id + '"]').removeClass('active');

        calculateTotalPrice();
    });

    if(userCoins > 0) {
        $('#redeemCoinSection').show();
    } else {
        $('#redeemCoinSection').hide();
    }

});

// function updateSubtotal() {
//         let finalTotal = subtotal;

//         if ($("#redeemCoinCheckbox").is(":checked")) {
//             // Max coins user can use for this subtotal
//             let maxCoinValue = subtotal * (maxCoinPercent / 100);
//             let maxCoinsAllowed = Math.floor(maxCoinValue * coinConversionRate);

//             let coinsToUse = Math.min(userCoins, maxCoinsAllowed);

//             let cashDiscount = coinsToUse / coinConversionRate;
//             finalTotal = subtotal - cashDiscount;

//             $("#redeemCoinsUsed").text(coinsToUse);
//             $("#redeemCashSaved").text(cashDiscount.toFixed(2));
//             $(".redeem_info").show();
//         } else {
//             $(".redeem_info").hide();
//         }

//         $(".temp_subtotal_amount").text(`$${finalTotal.toFixed(2)}`);
// }

function updateSubtotal() {
    let finalTotal = subtotal;

    if ($("#redeemCoinCheckbox").is(":checked")) {
        $('#is_redeem').val(1);
        // Max coins user can use (based on 80% limit)
        let maxCoinValue = subtotal * (maxCoinPercent / 100);
        let maxCoinsAllowed = Math.floor(maxCoinValue * coinConversionRate);

        // Use coins in multiples of 100 only
        let coinsToUse = Math.min(userCoins, maxCoinsAllowed);
        coinsToUse = Math.floor(coinsToUse / 100) * 100; 

        // Convert to $ value, round to 2 decimals
        let cashDiscount = (coinsToUse / coinConversionRate);
        cashDiscount = Math.round(cashDiscount * 100) / 100;

        // Adjust final total, round to 2 decimals
        finalTotal = subtotal - cashDiscount;
        finalTotal = Math.round(finalTotal * 100) / 100;

        $("#redeemCoinsUsed").text(coinsToUse);
        $("#redeemCashSaved").text(cashDiscount.toFixed(2));
        $(".redeem_info").show();
    } else {
        $(".redeem_info").hide();
        $('#is_redeem').val(0);
    }

    $(".temp_subtotal_amount").text(`$${finalTotal.toFixed(2)}`);
}


function calculateTotalPrice() {
    const categoryId = parseInt(window.category_id);
    let price = parseInt(window.productPrice);
    let orderPrice = parseInt(window.productOfferPrice);
    const discount = 10;
    let total = 0;

    $('.popup_price_license:checked').each(function () {
        const opVal = $(this).val(); 
        if (opVal == "Personal") {
            total += orderPrice;
        } else {
            const commercialPrice = price * 3;
            total += Math.round(commercialPrice - (commercialPrice * (discount / 100)));
        }
    });

    $('.tempAddOnServices li').each(function() {
        total += parseFloat($(this).find('h4').text().replace('$', '')) || 0;
    });

    $('.temp_subtotal_amount').html('$' + Math.round(total.toFixed(2)));
    subtotal = total;
    updateSubtotal();
    return total;
}