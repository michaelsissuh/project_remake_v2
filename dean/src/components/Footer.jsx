import React from "react";

const Footer = () => {
  return (
    <footer className="bg-gray-900 mt-10 py-6">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <p className="text-gray-400 text-sm">
              © 2025 Dean of Students Portal | All rights reserved
            </p>
          </div>
          <div className="flex space-x-4">
            <a href="#" className="text-gray-400 hover:text-indigo-400">
              <i className="fab fa-facebook-f"></i>
            </a>
            <a href="#" className="text-gray-400 hover:text-indigo-400">
              <i className="fab fa-twitter"></i>
            </a>
            <a href="#" className="text-gray-400 hover:text-indigo-400">
              <i className="fab fa-instagram"></i>
            </a>
            <a href="#" className="text-gray-400 hover:text-indigo-400">
              <i className="fab fa-linkedin-in"></i>
            </a>
          </div>
        </div>
        <div className="mt-4 text-center text-xs text-gray-500">
          <a href="#" className="hover:text-gray-400 mx-2">Privacy Policy</a>
          <a href="#" className="hover:text-gray-400 mx-2">Terms of Service</a>
          <a href="#" className="hover:text-gray-400 mx-2">Contact Support</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
