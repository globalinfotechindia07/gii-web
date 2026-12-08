"use client";

import React from 'react';
import Head from "next/head"; // âœ… ADD THIS
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useMutation } from "@tanstack/react-query";
import { submitContactForm } from "../../services";

const ContactSection = () => {
  const contactMutation = useMutation({ mutationFn: submitContactForm });

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    contactMutation.mutate(
      { name: formData.get("name"), email: formData.get("email"), subject: formData.get("subject"), message: formData.get("message") },
      { onSuccess: () => form.reset() }
    );
  };
  return (
    <>
      {/* âœ… SEO META TAGS */}
      <Head>
        <title>Contact Global Infotech India | Web & Software Development Company</title>

        <meta
          name="description"
          content="Contact Global Infotech India for web development, mobile app development, SaaS solutions, and IT services. Get in touch for business inquiries and project collaborations worldwide."
        />

        <meta
          name="keywords"
          content="contact IT company, web development company contact, software company India contact, hire developers India, global infotech contact, IT services contact, mobile app development company contact, SaaS development company contact"
        />
      </Head>

      <section id="contact" className="py-16 px-4 bg-gray-900 text-white mt-16">
        <div className="container mx-auto">
          
          <div className="text-center mb-12">
            {/* âœ… H1 for SEO */}
            <h1 className="text-3xl sm:text-4xl font-bold mb-4">
              Contact Global Infotech India
            </h1>

            <p className="text-gray-400 max-w-2xl mx-auto">
              Get in touch with our team for web development, mobile app development,
              SaaS solutions, and IT services. We work with clients globally.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* Contact Info */}
            <div className="space-y-6">
              
              <div className="flex items-start space-x-4">
                <MapPin className="text-blue-400 flex-shrink-0" size={24} />
                <div>
                  <h3 className="font-semibold text-lg mb-2">Address</h3>
                  <p className="text-gray-400">
                    Global Infotech India Pvt. Ltd.<br />
                    Shantiniketan Society, Pratap Nagar,<br />
                    Nagpur, Maharashtra 440022 
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <Phone className="text-blue-400 flex-shrink-0" size={24} />
                <div>
                  <h3 className="font-semibold text-lg mb-2">Phone</h3>
                  <p className="text-gray-400">+91 8788610181</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <Mail className="text-blue-400 flex-shrink-0" size={24} />
                <div>
                  <h3 className="font-semibold text-lg mb-2">Email</h3>
                  <p className="text-gray-400">info@globalinfotechindia.com</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <Clock className="text-blue-400 flex-shrink-0" size={24} />
                <div>
                  <h3 className="font-semibold text-lg mb-2">Business Hours</h3>
                  <p className="text-gray-400">Monday - Friday: 9:00 AM - 7:00 PM</p>
                  <p className="text-gray-400">Saturday: 9:00 AM - 5:00 PM</p>
                </div>
              </div>

            </div>

            {/* Contact Form */}
            <form className="space-y-4" onSubmit={handleSubmit}>
              <input name="name" required type="text" placeholder="Your Name" className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-blue-400 text-white" />
              <input name="email" required type="email" placeholder="Your Email" className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-blue-400 text-white" />
              <input name="subject" required type="text" placeholder="Subject" className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-blue-400 text-white" />
              <textarea name="message" required rows="5" placeholder="Your Message" className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-blue-400 text-white"></textarea>
              
              <button disabled={contactMutation.isPending} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 px-6 rounded-lg transition">
                {contactMutation.isPending ? "Sending..." : "Send Message"}
              </button>
              {contactMutation.isSuccess && <p role="status" className="text-green-400">Your message has been sent.</p>}
              {contactMutation.isError && <p role="alert" className="text-red-400">{contactMutation.error?.response?.data?.message || "Unable to send your message. Please try again."}</p>}
            </form>

          </div>
        </div>
      </section>
    </>
  );
};

export default ContactSection;

