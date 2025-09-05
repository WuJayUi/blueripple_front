import React, { useState, useEffect } from "react";
import "./Banner.css";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

function Banner() {
    const [notActiveBanners, setNotActiveBanners] = useState([]);
    const [activeBanners, setActiveBanners] = useState([]);
    const [result, setResult] = useState("");
    const [uploadForm, setUploadForm] = useState({
        title: "",
        content: "",
        linkUrl: "",
        file: null,
    });

    // === 取得未啟用 ===
    const handleGetNotActiveBanner = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/back/getNotActiveBanner`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
            });
            const data = await response.json();
            setNotActiveBanners(data.banner);
            setResult("");
        } catch (err) {
            console.error(err);
            setResult("取得未啟用輪播失敗");
        }
    };

    // === 取得已啟用 ===
    const handleGetActiveBanner = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/back/getActiveBanner`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
            });
            const data = await response.json();
            setActiveBanners(data.banner);
            setResult("");
        } catch (err) {
            console.error(err);
            setResult("取得已啟用輪播失敗");
        }
    };

    // === 上傳輪播 ===
    const handleUploadBanner = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append("title", uploadForm.title);
            formData.append("content", uploadForm.content);
            if (uploadForm.linkUrl) formData.append("linkUrl", uploadForm.linkUrl);
            formData.append("file", uploadForm.file);

            const response = await fetch(`${API_BASE_URL}/back/uploadBanner`, {
                method: "POST",
                body: formData,
            });
            const text = await response.text();
            setResult(text);
            setUploadForm({ title: "", content: "", linkUrl: "", file: null });

            // 上傳成功後自動刷新
            await handleGetNotActiveBanner();
            await handleGetActiveBanner();
        } catch (err) {
            console.error(err);
            setResult("上傳失敗");
        }
    };

    // === 設定上架輪播 ===
    const handleDoActiveBanner = async () => {
        try {
            const requestBody = {
                banners: activeBanners.map((b, index) => ({
                    id: b.id,
                    priority: index + 1,
                })),
            };

            const response = await fetch(`${API_BASE_URL}/back/doActiveBanner`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody),
            });
            const text = await response.text();
            setResult(text);
        } catch (err) {
            console.error(err);
            setResult("設定上架輪播失敗");
        }
    };

    // === 拖曳開始 ===
    const handleDragStart = (e, item, sourceIndex, sourceListName) => {
        e.dataTransfer.setData("bannerItem", JSON.stringify(item));
        e.dataTransfer.setData("sourceListName", sourceListName);
        e.dataTransfer.setData("sourceIndex", sourceIndex);
        e.dataTransfer.effectAllowed = "move";
    };

    // === 更新 activeBanners priority ===
    const updateActivePriority = (list) =>
        list.map((b, idx) => ({ ...b, priority: idx + 1 }));

    // === 拖曳放下：有圖→交換；空格→插入 ===
    const handleDrop = (e, targetIndex, targetListName) => {
        e.preventDefault();

        const draggedItem = JSON.parse(e.dataTransfer.getData("bannerItem"));
        const sourceListName = e.dataTransfer.getData("sourceListName");
        const sourceIndex = parseInt(e.dataTransfer.getData("sourceIndex"), 10);

        const getList = (name) =>
            name === "active"
                ? [activeBanners, setActiveBanners]
                : [notActiveBanners, setNotActiveBanners];

        const [sourceList, setSourceList] = getList(sourceListName);
        const [targetList, setTargetList] = getList(targetListName);

        if (sourceListName === targetListName && sourceIndex === targetIndex) return;

        const newSource = [...sourceList];
        const newTarget = sourceListName === targetListName ? newSource : [...targetList];

        const targetItem = newTarget[targetIndex];

        if (sourceListName === targetListName) {
            // 同列表
            if (targetItem === undefined) {
                const [moved] = newSource.splice(sourceIndex, 1);
                if (targetIndex >= newSource.length) newSource.push(moved);
                else newSource.splice(targetIndex, 0, moved);
            } else {
                [newSource[sourceIndex], newSource[targetIndex]] = [
                    newSource[targetIndex],
                    newSource[sourceIndex],
                ];
            }

            if (targetListName === "active") setSourceList(updateActivePriority(newSource));
            else setSourceList(newSource);
        } else {
            // 跨列表
            if (targetItem === undefined) {
                const [moved] = newSource.splice(sourceIndex, 1);
                if (targetIndex >= newTarget.length) newTarget.push(moved);
                else newTarget.splice(targetIndex, 0, moved);
            } else {
                newSource[sourceIndex] = targetItem;
                newTarget[targetIndex] = draggedItem;
            }

            if (sourceListName === "active") setSourceList(updateActivePriority(newSource));
            else setSourceList(newSource);

            if (targetListName === "active") setTargetList(updateActivePriority(newTarget));
            else setTargetList(newTarget);
        }
    };

    const handleDragOver = (e) => e.preventDefault();

    // === 頁面載入自動呼叫 ===
    useEffect(() => {
        handleGetNotActiveBanner();
        handleGetActiveBanner();
    }, []);

    return (
        <div className="banner-container">
            <h1>輪播管理頁面</h1>
            {result && <p className="error">{result}</p>}

            <div className="banner-grid">
                {/* 上傳區 */}
                <div className="banner-section">
                    <h2>上傳新輪播</h2>
                    <form onSubmit={handleUploadBanner} className="upload-form">
                        <div>
                            <label>標題：</label>
                            <input
                                type="text"
                                value={uploadForm.title}
                                onChange={(e) =>
                                    setUploadForm({ ...uploadForm, title: e.target.value })
                                }
                                required
                            />
                        </div>
                        <div>
                            <label>內容：</label>
                            <input
                                type="text"
                                value={uploadForm.content}
                                onChange={(e) =>
                                    setUploadForm({ ...uploadForm, content: e.target.value })
                                }
                                required
                            />
                        </div>
                        <div>
                            <label>連結：</label>
                            <input
                                type="text"
                                value={uploadForm.linkUrl}
                                onChange={(e) =>
                                    setUploadForm({ ...uploadForm, linkUrl: e.target.value })
                                }
                            />
                        </div>
                        <div>
                            <label>圖片：</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    setUploadForm({ ...uploadForm, file: e.target.files[0] })
                                }
                                required
                            />
                        </div>
                        <button type="submit" className="btn-upload">
                            上傳
                        </button>
                    </form>
                </div>

                {/* 已啟用 */}
                <div className="banner-section">
                    <h2>已啟用輪播</h2>
                    <table className="banner-table">
                        <thead>
                            <tr>
                                <th>順序</th>
                                <th>標題</th>
                                <th>內容</th>
                                <th>圖片</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Array.from({ length: 6 }).map((_, idx) => {
                                const item = activeBanners[idx];
                                return (
                                    <tr
                                        key={idx}
                                        draggable={!!item}
                                        onDragStart={(e) => item && handleDragStart(e, item, idx, "active")}
                                        onDragOver={handleDragOver}
                                        onDrop={(e) => handleDrop(e, idx, "active")}
                                        className="banner-row"
                                    >
                                        <td>{idx + 1}</td>
                                        <td>{item ? item.title : "-"}</td>
                                        <td>{item ? item.content : "-"}</td>
                                        <td>
                                            {item ? (
                                                <img
                                                    src={item.imgBase64}
                                                    alt={item.imgName}
                                                    className="banner-img"
                                                />
                                            ) : (
                                                "-"
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* 未啟用 */}
                <div className="banner-section">
                    <h2>未啟用輪播</h2>
                    <table className="banner-table">
                        <thead>
                            <tr>
                                <th>標題</th>
                                <th>內容</th>
                                <th>圖片</th>
                            </tr>
                        </thead>
                        <tbody>
                            {notActiveBanners.map((item, idx) => (
                                <tr
                                    key={item.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, item, idx, "notActive")}
                                    onDragOver={handleDragOver}
                                    onDrop={(e) => handleDrop(e, idx, "notActive")}
                                    className="banner-row"
                                >
                                    <td>{item.title}</td>
                                    <td>{item.content}</td>
                                    <td>
                                        <img src={item.imgBase64} alt={item.imgName} className="banner-img" />
                                    </td>
                                </tr>
                            ))}
                            {/* 追加到最後的投放區 */}
                            <tr
                                className="banner-row dropzone"
                                onDragOver={handleDragOver}
                                onDrop={(e) => handleDrop(e, notActiveBanners.length, "notActive")}
                            >
                                <td colSpan={3} style={{ textAlign: "center", color: "#888" }}>
                                    拖曳到此可加入未啟用
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div style={{ marginTop: "20px", textAlign: "center" }}>
                <button className="btn-fetch" onClick={handleDoActiveBanner}>
                    設定上架輪播
                </button>
            </div>
        </div>
    );
}

export default Banner;
