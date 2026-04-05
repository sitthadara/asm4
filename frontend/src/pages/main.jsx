import React, { useState, useEffect } from "react"
import SideBar from "../components/Sidebar"
import MaterialTable from "@material-table/core"
import { useCookies } from 'react-cookie'
import { toast } from "react-hot-toast";
import api from "../api/axios";

export default function Main(props) {
    const [cookies, ] = useCookies(['token'])
    const [activities, setActivities] = useState([])

    useEffect(() => {
        toast.promise(
            api.get('/activities', { headers: { Authorization: 'Bearer ' + cookies.token }}),
            {
                loading: "กำลังโหลดข้อมูล...",
                success: (res) => {
                    setActivities(res.data)
                    return "โหลดข้อมูลสําเร็จ";
                },
                error: (err) => {
                    return err?.response?.data?.message || "Internal server error.";
                },
            }
        );
    }, [cookies.token]);

    const addRow = async (newData) => {
        toast.promise(
            api.post('/activities', newData, { headers: { Authorization: 'Bearer ' + cookies.token }}),
            {
                loading: "กำลังโหลดข้อมูล...",
                success: (res) => {
                    setActivities((prev) => [...prev, newData])
                    return "เพิ่มกิจกรรมสําเร็จ";
                },
                error: (err) => {
                    return err?.response?.data?.message || "Internal server error.";
                },
            }
        );
    };

    const updateRow = async (newData, oldData) => {
        toast.promise(
            api.put('/activities/' + oldData.id, { name: newData.name, when: newData.when }, { headers: { Authorization: 'Bearer ' + cookies.token }}),
            {
                loading: "กำลังโหลดข้อมูล...",
                success: (res) => {
                    setActivities((prev) => prev.map((x) => x.id === oldData.id ? newData : x))
                    return "แก้ไขกิจกรรมสําเร็จ";
                },
                error: (err) => {
                    return err?.response?.data?.message || "Internal server error.";
                },
            }
        );
    }

    const deleteRow = async (oldData) => {
        toast.promise(
            api.delete('/activities/' + oldData.id, { headers: { Authorization: 'Bearer ' + cookies.token }}),
            {
                loading: "กำลังโหลดข้อมูล...",
                success: (res) => {
                    setActivities((prev) => prev.filter((x) => x.id !== oldData.id))
                    return "ลบกิจกรรมสําเร็จ";
                },
                error: (err) => {
                    return err?.response?.data?.message || "Internal server error.";
                },
            }
        );
    }

    return (
        <div style={{ display: "flex" }}>
            <SideBar />
            <div style={{ flexGrow: 1, padding: 60 }}>
                <MaterialTable
                    title="กิจกรรมของฉัน"
                    columns={[
                        { title: "กิจกรรม", field: "name" },
                        { title: "วันเวลา", field: "when", type: "datetime" },
                    ]}
                    data={activities}
                    editable={{
                        onRowAdd: addRow,
                        onRowUpdate: updateRow,
                        onRowDelete: deleteRow
                    }}
                    options={{ 
                        actionsColumnIndex: -1,
                        pageSize: 10
                    }}
                />
            </div>
        </div>
    )
}