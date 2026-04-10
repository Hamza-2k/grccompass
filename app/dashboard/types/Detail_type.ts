export type FrameworkDetail = {
  frameworkname: string;
  framework_metadata:{
    Framework_created_at : string;
    Framework_updated_at : string;
    key_requirements: string []| null;
    version_label: string;
  } | null
  regulatory:   {
    regulatory_status: string | null;
    regulatory_name: string | null;
    regulatory_website: string | null;
    regulatory_phone: string | null;
    regulatory_contact_email: string | null;
                } | null;
  document:{
    document_title: string | null;
    document_website: string | null;
    document_summary: string | null;} | null;

  mapping: {
    function_name: string | null;
    category_name: string | null;
    category_fullname: string | null;
    category_description: string | null;
    subcategory_name: string | null;
    subsubcategory_description: string | null;
   } | null;
  
}
