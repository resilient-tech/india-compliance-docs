var faq_list = [
  [
    "Is the app paid?",
    "The app is free and open source. You can use most of the features without making a purchase. However, there are associated charges for support and API credits.",
  ],
  [
    "Why do you charge for API credits?",
    "Services provided by GSPs for the APIs come at a cost. This charge goes directly for the payment for the said services and maintaining the app to provide you with a seamless experience.",
  ],
  [
    "Why should we purchase from you and not GSPs?",
    `You shall receive the following benefits for purchasing from us. <br>
        <ul>
            <li>One bundled package to access all APIs</li>
            <li>Get virtually lifetime validity for your credits</li>
            <li>Easy purchase and management</li>
            <li>Micro pricing to ensure you pay only for what you use</li>
            <li>Support Open Source</li>
    `,
  ],
  [
    "What do you log?",
    "We respect your data and privacy. We only make access logs for the API request for billing purposes. We also log failed responses to improve the service. For more details, refer to the Privacy Policy.",
  ],
  [
    "How do I sign up for a free trial?",
    "Install the app --> Go to India Compliance Account Page --> Sign up --> Verify e-Mail. We shall then activate your account with free credits.",
  ],
  [
    'What does "Credit" mean?',
    "Credits are the API Requests you purchase. 1 Credit = 1 API Request. It is one request to the NIC or Govt Portal to request or process any data. ",
  ],
  [
    "Can I use the same service on more than one site?",
    "Yes, you can log in to any other site using the same account by verifying your e-mail.",
  ],
  [
    "What is the pricing plan offered?",
    "We offer a simple pricing plan with pay for what you use model. The minimum purchase plan comes with as low as 2500 requests per annum and any further in multiples of 2500.",
  ],
  [
    "Can I claim a refund?",
    "No, once you make a purchase, it would be non-refundable. However, we offer a free trial for you to try the service before you make a purchase. Also, you can always buy in smaller bits.",
  ],
  [
    "How does unlimited validity work?",
    "We give one year's validity with any purchase that you make. However, it gets extended for the unused credits if you make a new purchase before the expiry.",
  ],
  [
    "What is the service guarantee that you offer?",
    "We are hosted on AWS serverless platform to give you a 99.99% uptime for the API requests from our end. \n However, GSTN and NIC carry out planned maintenance of the servers at regular intervals. We shall e-mail you in advance for the same.",
  ]
];

// Embeded accordian
for(faq in faq_list){
  let faq_html = `
  <div class="collapsible-item">
    <a aria-controls="id-${faq}" aria-expanded="false" class="collapsible-title" data-bs-toggle="collapse" href="#id-${faq}" role="button">
      <div class="collapsible-item-title"> ${faq_list[faq][0]}</div>
      <svg class="collapsible-icon" height="24" viewBox="0 0 16 16" width="24" xmlns="http://www.w3.org/2000/svg">
          <path class="vertical" d="M8 4V12" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-miterlimit="10" stroke-width="1.5"></path>
          <path class="horizontal" d="M4 8H12" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-miterlimit="10" stroke-width="1.5"></path>
      </svg>
  </a>
  <div class="collapse collapsible-content from-markdown" id="id-${faq}">
      <div>
        <p>${faq_list[faq][1]}</p>
      </div>
  </div>
</div>`

  document.getElementById("collapsible").innerHTML = document.getElementById("collapsible").innerHTML + faq_html
}
