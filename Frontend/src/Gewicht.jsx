import { useState, useEffect, Fragment } from "react";
import { useNavigate } from "react-router-dom";
import "./Gewicht.css";
import 'animate.css';
import axios from "axios";
import { Navbar, Container, Button, Table, Modal, Row, Col } from "react-bootstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ReactApexChart from "react-apexcharts";
import { FaPen } from "react-icons/fa";
import { IoIosAddCircle } from "react-icons/io";
import { MdDelete } from "react-icons/md";
import { FaUserAlt } from "react-icons/fa";


const Gewicht = () => {
    const apiUrl = import.meta.env.VITE_API_URL;

    const [data, setData] = useState([]);
    const [chartData, setChartData] = useState({ series: [], options: {} });
    const navigate = useNavigate();

    const [BMIResult, setBMIResult] = useState(null);
    const [heightCm, setHeightCm] = useState("");
    const [showBMI, setShowBMI] = useState(false);
    const handleCloseBMI = () => setShowBMI(false);
    const handleShowBMI = () => setShowBMI(true);


    const [Gewicht, setGewicht] = useState("");
    const [showAdd, setShowAdd] = useState(false);
    const handleCloseAdd = () => setShowAdd(false);
    const handleShowAdd = () => setShowAdd(true);


    const [editID, setEditID] = useState("");
    const [editGewicht, setEditGewicht] = useState("");
    const [showEdit, setShowEdit] = useState(false);
    const handleCloseEdit = () => setShowEdit(false);
    const handleShowEdit = () => setShowEdit(true);


    const [selectedItem, setSelectedItem] = useState(null);


    const [isGewichtVandaagIngevuld, setIsGewichtVandaagIngevuld] = useState(false);

    useEffect(() => {
        const today = new Date().toLocaleDateString("sv-SE");

        // Check of er vandaag al gewicht is ingevoerd
        const existingWeight = data.find(item =>
            new Date(item.datum).toLocaleDateString("sv-SE") === today
        );
        setIsGewichtVandaagIngevuld(!!existingWeight);
    }, [data]);


    const [animateHinge, setAnimateHinge] = useState(false);

    const handleAnnuleerClick = () => {
        setAnimateHinge(true);
    };

    const handleAnimationEnd = () => {
        if (animateHinge) {
            handleCloseEdit();
            handleCloseAdd();
            setAnimateHinge(false);
        }
    };


    useEffect(() => {
        getData();
    }, []);

    useEffect(() => {
        updateChartData();
    }, [data]);

    const getData = async () => {
        const token = localStorage.getItem("token");
        console.log("Sending Token:", token);
        axios
            .get(`${apiUrl}/api/Gewicht/gewicht`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            .then((result) => {
                console.log(result.data);
                setData(result.data);
            })
            .catch((error) => {
                console.error("Error fetching gewicht:", error);
                toast.error("Failed to fetch gewicht");
            });
    };

    const updateChartData = () => {
        const gewichten = data.map(d => d.gewicht);

        setChartData({
            series: [
                {
                    name: "Gewicht",
                    data: data.map(item => ({
                        x: new Date(item.datum).toLocaleDateString("sv-SE"),
                        y: item.gewicht
                    }))
                }
            ],
            options: {
                chart: {
                    type: "area",
                    height: 350,
                    zoom: { enabled: true }
                },
                xaxis: {
                    type: "category",
                    title: { text: "Datum" }
                },
                yaxis: {
                    title: { text: "Gewicht (kg)" },
                    min: gewichten.length > 0 ? Math.min(...gewichten) - 0.5 : undefined,
                    max: gewichten.length > 0 ? Math.max(...gewichten) + 0.5 : undefined
                },
                tooltip: {
                    x: { format: "yyyy-MM-dd" }
                }
            }
        });
    };


    const handleDuplicateCheck = () => {
        const today = new Date().toLocaleDateString("sv-SE");

        const existingWeight = data.find(item => new Date(item.datum).toLocaleDateString("sv-SE") === today);

        if (existingWeight) {
            setSelectedItem(existingWeight);
            setEditGewicht(existingWeight.gewicht);
            setEditID(existingWeight.id);
            handleShowEdit();
        } else {
            handleShowAdd();
        }
    };

    const handleSave = () => {
        const token = localStorage.getItem("token");

        const axiosData = {
            gewicht: Gewicht,
            datum: new Date().toLocaleDateString("sv-SE"),
        };

        axios
            .post(`${apiUrl}/api/Gewicht/gewicht`, axiosData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            .then((response) => {
                if (response.status === 200) {
                    getData();
                    setGewicht("");
                    handleCloseAdd();
                    toast.success("Gewicht toegevoegd!");
                } else {
                    toast.error(`Gewicht toevoegen mislukt: ${response.data.message}`);
                }
            })
            .catch((error) => {
                const errorMessages = error.response?.data?.messages || [
                    error.response?.data?.message || "Gewicht toevoegen mislukt!",
                ];
                errorMessages.forEach((msg) => toast.error(msg));
            });
    };


    const handleEdit = (ID) => {
        handleShowEdit();
        const token = localStorage.getItem("token");

        axios
            .get(`${apiUrl}/api/Gewicht/gewicht/${ID}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            .then((result) => {
                console.log(result.data);
                setEditGewicht(result.data.gewicht);
                setEditID(ID);
            })
            .catch((error) => {
                console.error("Error bij het ophalen van gewicht:", error);
                toast.error("Gewicht niet gevonden!");
            });
    };


    const handleUpdate = async () => {
        const token = localStorage.getItem("token");

        const dataToSend = {
            id: editID,
            gewicht: editGewicht,
        };

        if (String(editGewicht).trim() === "") {
            toast.error("Voer een nieuw gewicht in!");
            return;
        }

        try {
            const response = await axios.put(
                `${apiUrl}/api/Gewicht/gewicht/${editID}`,
                dataToSend,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response.status === 200) {
                toast.success("Gewicht is succesvol bewerkt!");
                setEditGewicht("");
                setEditID("");
                handleCloseEdit();
                getData();
            } else {
                toast.error(`Gewicht bewerken mislukt: ${response.data.message}`);
            }
        } catch (error) {
            console.error("Error details:", error?.response || error);
            const errorMessages = error.response?.data?.messages || [
                error.response?.data?.message || "Error updating gewicht",
            ];
            errorMessages.forEach((msg) => toast.error(msg));
        }
    };

    const handleDelete = (ID) => {
        const token = localStorage.getItem("token");

        const clear = () => {
            setEditGewicht("");
            setEditID("");
        };

        if (window.confirm(`Weet je zeker dat je het gewicht wilt verwijderen?`)) {
            axios
                .delete(`${apiUrl}/api/Gewicht/gewicht/${ID}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })
                .then((result) => {
                    if (result.status === 200) {
                        clear();
                        handleCloseEdit();
                        toast.success("Gewicht is succesvol verwijderd!");
                        getData();
                    }
                })
                .catch((error) => {
                    toast.error("Gewicht verwijderen mislukt!");
                    console.error("Error bij verwijderen:", error);
                });
        }
    };


    const handleSubmitBMI = async () => {
        const height = Number(heightCm);

        const laatsteGewicht = data.length > 0
            ? data[data.length - 1].gewicht
            : null;

        if (!laatsteGewicht || !height) {
            toast.error("Vul je lengte in en zorg dat er een gewicht beschikbaar is.");
            return;
        }

        console.log("Height = ", height);
        console.log("Weight = ", laatsteGewicht);

        const result = await fetchBMI(laatsteGewicht, height);
        if (result) {
            console.log ('Totale result', result);

            setBMIResult({
                bmi: result.bmi,
                category: result.bmiCategoryForAdults?.category,
                normalRange: result.bmiCategoryForAdults?.normalRange,
                range: result.bmiCategoryForAdults?.range
            });
        }
    };



    async function fetchBMI(weightKg, heightCm) {
        const url = `https://smart-body-mass-index-calculator-bmi.p.rapidapi.com/api/BMI/metric`;

        const options = {
            params: {
                kg: weightKg,
                cm: heightCm
            },
            headers: {
                'X-RapidAPI-Key': '1fa9ecab4emshe0ec43545f5da02p161c79jsn1fa64e8f05b0',
                'X-RapidAPI-Host': 'smart-body-mass-index-calculator-bmi.p.rapidapi.com'
            }
        };

        try {
            const response = await axios.get(url, options);
            return response.data;
        } catch (error) {
            toast.error("Error bij het ophalen van BMI");
            console.error('Fout bij ophalen van BMI via Axios:', error);
            return null;
        }
    }

    return (
        <Fragment>
            <ToastContainer />
            <Navbar bg="primary" variant="dark" expand="lg">
                <Container>
                    <Navbar.Brand href="#home">MyWeightPal</Navbar.Brand>
                </Container>
                <Button
                    variant="outline-light"
                    className="logout-btn"
                    onClick={handleShowBMI}
                >
                    Bereken BMI
                </Button>

                <Button
                    variant="light"
                    className="profile-button"
                    onClick={() => navigate('/profile')}
                >
                    <FaUserAlt size={20} />
                </Button>

            </Navbar>

            <Container fluid>
                <div className="gewichttoevoegen">
                    <Button className="btn gewichttoevoegen-btn" id="GewichtToevoegenButton" onClick={handleDuplicateCheck}>
                        {isGewichtVandaagIngevuld ? "Gewicht bewerken" : "Gewicht toevoegen"} <IoIosAddCircle />
                    </Button>
                </div>
            </Container>
            <br />

            <Container fluid>
                <br />
                <ReactApexChart
                    key={chartData.series.length}
                    options={chartData.options}
                    series={chartData.series}
                    type="area"
                    height={350}
                />
            </Container>

            <Container className="custom-table-container">
                <Table striped bordered hover className="custom-table">
                    <thead className="header-row">
                    <tr>
                        <th>Gewicht</th>
                        <th>Datum</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {data.length > 0 ? (
                        data
                            .slice()
                            .sort((a, b) => new Date(b.datum) - new Date(a.datum))
                            .map((item, index) => (
                                <tr key={index}>
                                    <td>{item.gewicht} kg</td>
                                    <td>{new Date(item.datum).toLocaleDateString("nl-NL")}</td> {/* Oplossing voor juiste datumweergave */}
                                    <td>
                                        <Button className="btn edit-btn" id="EditPopUp" onClick={() => {
                                            setSelectedItem(item);
                                            handleEdit(item.id);
                                        }}>
                                            <FaPen size={16} />
                                        </Button>
                                    </td>
                                </tr>
                            ))
                    ) : (
                        <tr>
                            <td colSpan="3">Er is nog geen gewicht toegevoegd.</td>
                        </tr>
                    )}
                    </tbody>
                </Table>
            </Container>

            {/* Pop-up gewicht toevoegen */}
            <Modal show={showAdd} onHide={handleCloseAdd}>
                <Modal.Header closeButton>
                    <Modal.Title>Nieuw gewicht toevoegen.</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Row>
                        <Col>
                            <input
                                type="number"
                                className="form-control"
                                placeholder="Voer je gewicht in."
                                value={Gewicht}
                                onChange={(e) => setGewicht(e.target.value)}
                                min="0"
                                max="300"
                                required
                            />
                        </Col>
                    </Row>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        className={`animate__animated ${animateHinge ? "animate__hinge animate__slower" : ""}`}
                        onClick={handleAnnuleerClick}
                        onAnimationEnd={handleAnimationEnd}
                    >
                        Annuleer
                    </Button>
                    <Button onClick={handleSave}>Opslaan</Button>
                </Modal.Footer>
            </Modal>

            {/*Pop-up gewicht bewerken*/}
            <Modal show={showEdit} onHide={handleCloseEdit}>
                <Modal.Header closeButton>
                    <Modal.Title>Gewicht Bewerken</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Row>
                        <Col>
                            <input
                                type="number"
                                className="form-control"
                                placeholder="Voeg je nieuwe gewicht in."
                                value={editGewicht}
                                onChange={(e) => setEditGewicht(e.target.value)}
                                min="0"
                                max="300"
                                required
                            />
                        </Col>
                        <Button  className="btn delete-btn"
                                 id="delete-button"
                                 onClick={() => {
                                     handleDelete(selectedItem.id);
                                 }}>
                            <MdDelete size={18}/>
                        </Button>
                    </Row>
                </Modal.Body>
                <Modal.Footer className="menu-footer">
                    <Button
                        className={`btn menu-btn animate__animated ${animateHinge ? "animate__hinge animate__slower" : ""}`}
                        onClick={handleAnnuleerClick}
                        onAnimationEnd={handleAnimationEnd}
                    >
                        Annuleer
                    </Button>
                    <Button className="btn menu-btn" onClick={handleUpdate}>
                        Wijzigingen opslaan
                    </Button>
                </Modal.Footer>
            </Modal>

            {/*Pop-up BMI*/}
            <Modal show={showBMI} onHide={handleCloseBMI}>
                <Modal.Header closeButton>
                    <Modal.Title>BMI bereken</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Row>
                        <h6>Voer je lengte in centimeters in!</h6>
                        <Col>
                            <input
                                type="number"
                                className="form-control"
                                placeholder="Voer je lengte in (Cm)"
                                value={heightCm}
                                onChange={(e) => setHeightCm(e.target.value)}
                                min="0"
                                max="300"
                                required
                            />
                        </Col>
                    </Row>
                    <Row>
                        <Button className="btn menu-btn" onClick={handleSubmitBMI}>
                            Bereken BMI
                        </Button>
                    </Row>
                    <Row>
                        {BMIResult && (
                            <div className="mt-3 p-3 border rounded bg-light">
                                <h5>Resultaat</h5>
                                <p><strong>BMI:</strong> {BMIResult.bmi.toFixed(2)}</p>
                                <p><strong>Categorie:</strong> {BMIResult.category}</p>
                                <p><strong>Normaal bereik:</strong> {BMIResult.normalRange}</p>
                                <p><strong>Bereik:</strong> {BMIResult.range}</p>
                            </div>
                        )}
                    </Row>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        className={`animate__animated ${animateHinge ? "animate__hinge animate__slower" : ""}`}
                        onClick={handleCloseBMI}
                    >
                        Sluit
                    </Button>
                </Modal.Footer>
            </Modal>
        </Fragment>
    );
};

export default Gewicht;
