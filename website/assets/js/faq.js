var faq_list = [
  [
    "Is the app free?",
    "Yes, the app is free and open source, allowing you to access most features without any cost. However, there may be charges associated with support and API credits.",
  ],
  [
    "Why do you charge for API credits?",
    "The charges for API credits cover the cost of services provided by GSPs (GST Suvidha Providers) for seamless integration with government portals and maintaining the app's performance and reliability.",
  ],
  [
    "Why should we purchase from you and not GSPs?",
    `By purchasing from us, you'll enjoy several benefits: <br>
        <ul>
            <li>One bundled package to access all APIs</li>
            <li>Credits valid for 12 months, extended when you buy again</li>
            <li>Easy purchase and management</li>
            <li>Micro pricing ensures you pay only for what you use</li>
            <li>Support for Open Source initiatives</li>
    `,
  ],
  [
    "What do you log?",
    `We respect your data and privacy. We only make access logs for the API request for billing purposes. We also log failed responses to improve the service. For more details, refer to the <a href="privacy.html">Privacy Policy</a>.`,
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
    "How do I sign up for a free trial?",
    "Install the app --> Go to India Compliance Account Page --> Sign up --> Verify e-Mail. We shall then activate your account with free credits.",
  ],
  [
    "What is the pricing plan offered?",
    `
    We offer a simple pricing plan with pay for what you use model. The minimum purchase plan comes with as low as 1000 requests per annum and any further in multiples of 1000.
    <div class="card card-pricing" >
    <table class="plan-detail">
  <tr>
    <td></td>
    <td>
      <p><strong>Price per Credit(excl. GST)</strong></p>
    </td>
  </tr>
  <tr>
    <td>First 10000 Credits </td>
    <td> ₹ 0.50</td>
  </tr>
  <tr>
    <td>Next 40000 Credits </td>
    <td> ₹ 0.40</td>
  </tr>
  <tr>
    <td>Any Additional Credits </td>
    <td> ₹ 0.30</td>
  </tr>
</table>
<div>
  <p><strong>Validity</strong></p>
  <p>Credits are valid for 12 months. If you buy again before they expire, India Compliance also extends the credits that you have left.</p>
</div>
</div>
    `
  ],
  [
    "Can I claim a refund?",
    "Unfortunately, all purchases made are non-refundable. However, we provide a free trial for you to evaluate the service before making a purchase. Additionally, you have the flexibility to buy credits in smaller increments.",
  ],
  [
    "How long are credits valid?",
    "Credits are valid for 12 months. If you buy again before they expire, India Compliance also extends the credits that you have left.",
  ],
  [
    "What is the service guarantee that you offer?",
    "Our app is hosted on the AWS serverless platform, ensuring a 99.99% uptime for API requests. However, please note that scheduled maintenance by GSTN and NIC may cause temporary disruptions.",
  ]
];

// Embedded accordion
for (faq in faq_list) {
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
