'use client';
import { useParams } from 'next/navigation'
import { FrameworkTable } from './helpter/table_component';
import { useEffect, useState } from 'react';
import { FetchDetails } from './helpter/fetch_details';
import { FrameworkDetail } from '../../types/Detail_type';
import { FrameworkCard } from './helpter/card_component';


export default  function Frameworkdetail_page() {
    const [frameworkData, setFrameworkData] = useState<FrameworkDetail[]>([]);
    const param_id = useParams().id;
    const decodedName = typeof param_id === 'string' ? decodeURIComponent(param_id) : '';
    console.log(frameworkData)

 useEffect(() => {
        const fetchData = async () => {
            const map = await FetchDetails(decodedName);
            setFrameworkData(map);
        };
        fetchData();
    }, [decodedName]);
  return (
    <>           
        <FrameworkCard data={frameworkData} />
        <FrameworkTable data={frameworkData} />
    </>
  );
}