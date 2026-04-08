import { useState, useEffect } from 'react';  // Remove 'use' import if not used
import { FetchDetails } from './fetch_details'
import { FrameworkDetail } from '../../../types/Detail_type'

export function FrameworkTable({ data }: { data: FrameworkDetail[] }) {
    if (!data ) {
        return <div className="text-center py-12 text-gray-600">No data returned from the function.</div>;  
    }
    return (
        <>
            {/* Scrollable Container */}
            <div className="overflow-x-auto border border-gray-200 rounded-2xl bg-white max-h-[600px] overflow-y-auto">
                <table className="w-full min-w-full text-sm">
                    <thead className="sticky top-0 bg-gray-100 border-b border-gray-300">
                        <tr>
                            <th className="px-6 py-4 text-left font-bold">Function Area</th>
                            <th className="px-6 py-4 text-left font-bold">Category Name</th>
                            <th className="px-6 py-4 text-left font-bold">Category Full Name</th>
                            <th className="px-6 py-4 text-left font-bold">Category Description</th>
                            <th className="px-6 py-4 text-left font-bold">Subcategory Name</th>
                            <th className="px-6 py-4 text-left font-bold">Subcategory Description</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {data.map((row, index) => (
                            <tr key={index} className="hover:bg-gray-50 transition-colors"> 
                                <td className="px-6 py-4 text-gray-700">{row.mapping?.function_name || '—'}</td>
                                <td className="px-6 py-4 text-gray-700">{row.mapping?.category_name || '—'}</td>
                                <td className="px-6 py-4 text-gray-700">{row.mapping?.category_fullname || '—'}</td>
                                <td className="px-6 py-4 text-gray-700">{row.mapping?.category_description || '—'}</td>
                                <td className="px-6 py-4 text-gray-700">{row.mapping?.subcategory_name || '—'}</td>
                                <td className="px-6 py-4 text-gray-700">{row.mapping?.subsubcategory_description || '—'}</td>
                                
                            
                                
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="text-xs text-gray-500 mt-3 text-center">
                {data.length} row{data.length > 1 ? 's' : ''} returned • Scroll horizontally and vertically
            </div>
        </>
    );
}