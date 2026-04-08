import { FrameworkDetail } from '../../../types/Detail_type';


export function FrameworkCard({ data }: { data: FrameworkDetail[] }) {
  return (
    <>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-4 hover:shadow-md transition-shadow">
      <h3 className="text-xl font-bold text-gray-900 mb-4">{data[0]?.frameworkname}</h3>

      {data[0]?.framework_metadata && (
        <div className="mb-4">
          <h4 className="text-lg font-semibold text-gray-700 mb-2">Framework Metadata</h4>
          
            <p className="text-sm text-gray-600">
                <strong>Version:</strong> {data[0]?.framework_metadata.version_label || 'N/A'}
            </p>
            <p className="text-sm text-gray-600">
                <strong>Created At:</strong> {data[0]?.framework_metadata.Framework_created_at || 'N/A'}
            </p>
            <p className="text-sm text-gray-600">
                <strong>Updated At:</strong> {data[0]?.framework_metadata.Framework_updated_at || 'N/A'}
            </p>

          {data[0]?.framework_metadata.key_requirements && (
            <p className="text-sm text-gray-600">
              <strong>Key Requirements:</strong> {Array.isArray(data[0]?.framework_metadata.key_requirements) 
                ? data[0]?.framework_metadata.key_requirements.join(', ') 
                : data[0]?.framework_metadata.key_requirements}
            </p>
          )}
        </div>
      )}
      {data[0]?.regulatory && (
        <div className="mb-4">
          <h4 className="text-lg font-semibold text-gray-700 mb-2">Regulatory</h4>
          <p className="text-sm text-gray-600">
            <strong>Status:</strong> {data[0]?.regulatory.regulatory_status || 'N/A'}
          </p>
          <p className="text-sm text-gray-600">
            <strong>Name:</strong> {data[0]?.regulatory.regulatory_name || 'N/A'}
          </p>
          {data[0]?.regulatory.regulatory_website && (
            <p className="text-sm text-gray-600">
              <strong>Website:</strong> 
              <a href={data[0]?.regulatory.regulatory_website} target="_blank" className="text-blue-600 hover:underline">
                {data[0]?.regulatory.regulatory_website}
              </a>
            </p>
          )}
          {data[0]?.regulatory.regulatory_phone && (
            <p className="text-sm text-gray-600">
              <strong>Phone:</strong> {data[0]?.regulatory.regulatory_phone}
            </p>
          )}
          {data[0]?.regulatory.regulatory_contact_email && (
            <p className="text-sm text-gray-600">
              <strong>Email:</strong> 
              <a href={`mailto:${data[0]?.regulatory.regulatory_contact_email}`} className="text-blue-600 hover:underline">
                {data[0]?.regulatory.regulatory_contact_email}
              </a>
            </p>
          )}
        </div>
      )}

      {data[0]?.document && (
        <div className="mb-4">
          <h4 className="text-lg font-semibold text-gray-700 mb-2">Document</h4>
          <p className="text-sm text-gray-600">
            <strong>Title:</strong> {data[0]?.document.document_title || 'N/A'}
          </p>
          {data[0]?.document.document_website && (
            <p className="text-sm text-gray-600">
              <strong>Website:</strong> 
              <a href={data[0]?.document.document_website} target="_blank" className="text-blue-600 hover:underline">
                {data[0]?.document.document_website}
              </a>
            </p>
          )}
          {data[0]?.document.document_summary && (
            <p className="text-sm text-gray-600">
              <strong>Summary:</strong> {data[0]?.document.document_summary}
            </p>
          )}
        </div>
      )}
        </div>
        </>
    );}