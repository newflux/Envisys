// Privacy policy and terms of use. The privacy text describes only what this site actually does: the enquiry form opens the
// visitor's own email program (nothing is stored by the site), Microsoft Clarity starts after the first interaction (main.ts),
// and the host keeps request logs. Change it when the site starts collecting anything else.
export interface Legal { path: string; title: string; lead: string; updated: string; sections: { h: string; p: string[] }[] }

export const legal: Legal[] = [
  {
    path: '/privacy', title: 'Privacy policy', updated: '2 December 2026',
    lead: 'What this website collects, why, and what you can ask us to do about it.',
    sections: [
      { h: 'Who we are', p: ['Envisys Technologies Private Limited, SB-58, 2nd Cross Road, 1st Stage, Peenya Industrial Estate, Bengaluru 560058, India. For anything about your data, write to enquiry@envisystech.com.'] },
      { h: 'When you contact us', p: ['The enquiry form on this site does not send or store anything itself: it opens your own email program with your message filled in, and you send it. We then hold what you chose to send us (usually your name, company, email address, phone number and the details of your enquiry), as we would any email.', 'The same applies when you call, write or message us on WhatsApp.'] },
      { h: 'How the site is used', p: ['After your first scroll, tap or key press, the site starts Microsoft Clarity, which records how pages are used: clicks, scrolling, mouse movement, the device, browser and approximate location. Clarity sets cookies to recognise a returning browser only if you accept them in the cookie notice; if you decline, it runs without cookies. It masks what is typed into form fields. The site also uses Google Analytics, which counts visits, the pages viewed, how visitors arrived, links and downloads clicked, quote requests sent and questions asked in the site search. It sets cookies only if you accept them; until then, or if you decline, it sends Google only cookieless measurements that do not identify you or your browser, and nothing is used for advertising. We use both to see which pages help visitors and what to fix. Microsoft’s and Google’s own privacy statements apply to the data they process.', 'Our host keeps standard request logs (IP address, browser and the pages requested) to run and secure the site.'] },
      { h: 'What we use it for', p: ['To answer enquiries and prepare quotations, to deliver and service equipment, to arrange testing and rentals, to improve this website and to keep it secure. We do not sell personal data, and we do not use it for advertising.'] },
      { h: 'Who else sees it', p: ['Only the service providers that run these functions for us (Microsoft for Clarity, Google for Analytics, our website host and our email provider), our distributors when your enquiry is from their territory and you ask us to involve them, and authorities when the law requires it.'] },
      { h: 'How long we keep it', p: ['Enquiries and business correspondence are kept as long as needed for the enquiry, the business relationship and our legal record-keeping. Clarity keeps usage recordings for its own limited period; Google Analytics keeps usage data for the period set in its settings, at most 14 months.'] },
      { h: 'Your choices and rights', p: ['You can accept or decline cookies in the notice shown on your first visit, change your mind with the Cookie settings link in the footer, or block them in your browser; the site works without them. Under applicable law, including India’s Digital Personal Data Protection Act, 2023, you can ask to see, correct or erase the personal data we hold about you, or withdraw consent. Write to enquiry@envisystech.com and we will reply.'] },
      { h: 'Changes', p: ['If the site starts collecting anything else, this page will say so first. The date at the top shows the last change.'] }
    ]
  },
  {
    path: '/terms', title: 'Terms of use', updated: '26 November 2026',
    lead: 'The terms for using this website and the information on it.',
    sections: [
      { h: 'This website', p: ['This website is run by Envisys Technologies Private Limited, Bengaluru, India, to describe its test chambers and services. By using it you accept these terms.'] },
      { h: 'Product information', p: ['Specifications, figures and descriptions are given in good faith and may change as products are developed. Pictures, drawings and figures are for illustration; the appearance and construction of a delivered chamber may differ. The specification that applies to a purchase is the one in our technical and commercial offer.'] },
      { h: 'No offer', p: ['Nothing on this site is an offer to sell. Prices, delivery, warranty and other terms are set only in a written quotation and order confirmation.'] },
      { h: 'Intellectual property', p: ['The text, photographs, drawings, data and the Envisys name and logo (a registered trademark) belong to Envisys Technologies or are used with permission. You may view and print pages and download brochures for your own evaluation; any other use needs our written permission.'] },
      { h: 'Links', p: ['Links to other websites are given for convenience. We are not responsible for their content or their privacy practices.'] },
      { h: 'Liability', p: ['The site is provided as it is. As far as the law allows, we are not liable for losses arising from the use of the information on it or from the site being unavailable. Test set-ups should always be confirmed with our engineers before you rely on them.'] },
      { h: 'Law', p: ['These terms are governed by the laws of India, and the courts at Bengaluru have jurisdiction.'] },
      { h: 'Contact', p: ['Questions about these terms: enquiry@envisystech.com.'] }
    ]
  }
]
