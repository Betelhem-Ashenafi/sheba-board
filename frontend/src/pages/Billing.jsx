import React from 'react';

const Billing = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white shadow sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Subscription Plan</h3>
          <div className="mt-2 max-w-xl text-sm text-gray-500">
            <p>You are currently on the <strong>Free Tier</strong>.</p>
          </div>
          <div className="mt-5">
            <button 
              type="button" 
              onClick={() => alert("Upgrade flow initiated.")}
              className="inline-flex items-center justify-center px-4 py-2 border border-transparent font-medium rounded-md text-white bg-primary hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:text-sm"
            >
              Upgrade to Pro
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white shadow sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Payment Methods</h3>
          <div className="mt-4">
             <div className="border rounded-md p-4 flex justify-between items-center">
                <div className="flex items-center">
                    <span className="text-2xl mr-4">💳</span>
                    <div>
                        <p className="font-medium">Visa ending in 4242</p>
                        <p className="text-sm text-gray-500">Expires 12/2025</p>
                    </div>
                </div>
                <button 
                  onClick={() => alert("Remove payment method?")}
                  className="text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
             </div>
             <button 
               onClick={() => alert("Add Payment Method modal opening...")}
               className="mt-4 text-primary hover:text-green-700 font-medium"
             >
               + Add Payment Method
             </button>
          </div>
        </div>
      </div>
      
      <div className="bg-white shadow sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Invoices</h3>
            <table className="min-w-full divide-y divide-gray-200 mt-4">
                <thead>
                    <tr>
                        <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 bg-gray-50 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Download</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    <tr>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Nov 01, 2025</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">$0.00</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Paid</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <a href="#" className="text-primary hover:text-green-900">PDF</a>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default Billing;
