import asyncio
from contextlib import suppress
from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel, ReturnDocument
from pymongo.errors import DuplicateKeyError
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Literal, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

VERIFY_THRESHOLD = 20

INDEXES: dict[str, list[IndexModel]] = {
    "spots": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("created_at", DESCENDING)], name="created_desc"),
    ],
    "votes": [
        IndexModel([("spot_id", ASCENDING), ("device_id", ASCENDING)], name="spot_device", unique=True),
        IndexModel([("device_id", ASCENDING)], name="device"),
    ],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)

app = FastAPI()
api_router = APIRouter(prefix="/api")

Category = Literal["safe_space", "transit", "shelter"]


class Spot(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: Category
    lat: float
    lng: float
    rating: float
    rating_count: int = 1
    votes: int = 0
    verified: bool = False
    tags: List[str] = []
    description: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class SpotCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    name: str = Field(min_length=2, max_length=80)
    category: Category
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)
    rating: int = Field(ge=1, le=5)
    tags: List[str] = Field(default_factory=list, max_length=12)
    description: str = Field(default="", max_length=500)


class ConfirmIn(BaseModel):
    device_id: str = Field(min_length=8, max_length=64)


SEED = [
    dict(name="GCOEN Main Gate Security Post", category="safe_space", lat=21.0441, lng=79.0473, rating=4.9, rating_count=31, votes=34,
         tags=["24/7 Guard", "CCTV", "Bright LED", "Helpdesk"],
         description="Manned security cabin at the Government College of Engineering main gate. Guards on duty round the clock, visitor register and CCTV covering the approach road. Safe to wait for cabs at night."),
    dict(name="Khapri Metro Station", category="transit", lat=21.0553, lng=79.0612, rating=4.6, rating_count=22, votes=27,
         tags=["Bright LED", "CCTV", "Wheelchair Accessible", "Step-Free Access"],
         description="Elevated Orange Line station with lifts on both sides, fully lit concourse and MahaMetro security staff at the entry. Feeder autos wait near the south exit."),
    dict(name="MIHAN Community Help Center", category="shelter", lat=21.0452, lng=79.0705, rating=4.2, rating_count=9, votes=12,
         tags=["Helpdesk", "First Aid", "Drinking Water"],
         description="Community help desk inside the MIHAN SEZ zone. Offers first aid, drinking water and a phone to call family. Open 8 AM to 10 PM; staff can arrange an escort to the bus stop."),
    dict(name="Airport South Metro Safe Zone", category="transit", lat=21.0815, lng=79.0612, rating=4.4, rating_count=14, votes=16,
         tags=["Bright LED", "CCTV", "Wheelchair Accessible"],
         description="Well-lit platforms and a designated waiting area near the ticket counter, visible to station control. Quieter after 9 PM, stay near the CCTV zone."),
    dict(name="Sitabuldi Inter-Change Helpdesk", category="safe_space", lat=21.1438, lng=79.0822, rating=4.7, rating_count=40, votes=46,
         tags=["24/7 Guard", "Helpdesk", "CCTV", "Wheelchair Accessible", "Women Help Desk"],
         description="Busiest interchange of the Nagpur Metro (Orange and Aqua lines). Dedicated helpdesk with women staff, police booth outside the main exit and crowds until late evening."),
    dict(name="VNIT Main Gate", category="safe_space", lat=21.1247, lng=79.0517, rating=4.5, rating_count=7, votes=8,
         tags=["24/7 Guard", "Bright LED"],
         description="Security post at the VNIT main gate on South Ambazari Road. Guards on duty all night and the gate area is brightly lit; good spot to wait for a ride."),
]

GLOBAL_SEED = [
    dict(name="Grand Central Terminal Info Booth", category="transit", lat=40.7527, lng=-73.9772, rating=4.8, rating_count=47, votes=52,
         tags=["24/7 Security", "Well-Lit", "CCTV", "Step-Free Access", "Helpdesk"],
         description="Iconic main concourse information booth, staffed daily with MTA police nearby. Bright, busy and step-free from Vanderbilt Hall."),
    dict(name="Times Square NYPD Precinct", category="safe_space", lat=40.7577, lng=-73.9857, rating=4.6, rating_count=33, votes=38,
         tags=["24/7 Security", "Well-Lit", "CCTV"],
         description="Small NYPD station on the Times Square traffic island. Officers on duty around the clock; one of the most brightly lit corners in the city."),
    dict(name="King's Cross St Pancras Station", category="transit", lat=51.5308, lng=-0.1238, rating=4.7, rating_count=36, votes=41,
         tags=["Well-Lit", "CCTV", "Step-Free Access", "Wheelchair Accessible", "Helpdesk"],
         description="Major interchange with British Transport Police office, staffed help points and step-free access to most lines. Busy until late."),
    dict(name="St Thomas' Hospital A&E", category="shelter", lat=51.4980, lng=-0.1188, rating=4.4, rating_count=12, votes=15,
         tags=["24/7 Security", "First Aid", "Wheelchair Accessible"],
         description="24-hour emergency department opposite the Houses of Parliament. Security at the entrance and a quiet waiting area."),
    dict(name="Cubbon Park Police Station", category="safe_space", lat=12.9763, lng=77.5929, rating=4.5, rating_count=21, votes=24,
         tags=["24/7 Security", "Women Help Desk", "Helpdesk"],
         description="Bengaluru city police station beside Cubbon Park with a women help desk. Safe meeting point near MG Road and Vidhana Soudha."),
    dict(name="MG Road Metro Station", category="transit", lat=12.9755, lng=77.6068, rating=4.3, rating_count=9, votes=11,
         tags=["Well-Lit", "CCTV", "Step-Free Access"],
         description="Purple Line station with lifts, security screening at entry and a well-lit boulevard outside. Crowded in the evening; good for pickups."),
]


async def seed_spots() -> None:
    existing = {d["name"] async for d in db.spots.find({}, {"_id": 0, "name": 1})}
    first_run = not existing
    docs = []
    for s in (SEED if first_run else []) + GLOBAL_SEED:
        if s["name"] in existing:
            continue
        spot = Spot(**s)
        spot.verified = spot.votes >= VERIFY_THRESHOLD
        docs.append(spot.model_dump())
    if docs:
        await db.spots.insert_many(docs)


@api_router.get("/")
async def root():
    return {"message": "SafeSpot Map API"}


@api_router.get("/spots", response_model=List[Spot])
async def list_spots(category: Optional[Category] = None, verified: Optional[bool] = None, limit: int = Query(500, ge=1, le=1000)):
    q = {}
    if category:
        q["category"] = category
    if verified is not None:
        q["verified"] = verified
    return await db.spots.find(q, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)


@api_router.get("/spots/{spot_id}", response_model=Spot)
async def get_spot(spot_id: str):
    doc = await db.spots.find_one({"id": spot_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Spot not found")
    return doc


@api_router.post("/spots", response_model=Spot, status_code=201)
async def create_spot(body: SpotCreate):
    spot = Spot(**body.model_dump(), rating_count=1, votes=0, verified=False)
    spot.name = spot.name.strip()
    spot.tags = list(dict.fromkeys(t.strip() for t in spot.tags if t.strip()))
    await db.spots.insert_one(spot.model_dump())
    return spot


@api_router.post("/spots/{spot_id}/confirm", response_model=Spot)
async def confirm_spot(spot_id: str, body: ConfirmIn):
    doc = await db.spots.find_one({"id": spot_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Spot not found")
    try:
        await db.votes.insert_one({"spot_id": spot_id, "device_id": body.device_id,
                                   "created_at": datetime.now(timezone.utc).isoformat()})
    except DuplicateKeyError:
        raise HTTPException(409, "You already confirmed this spot")
    # a confirmation counts as a 5-star safety rating; single atomic pipeline update
    updated = await db.spots.find_one_and_update(
        {"id": spot_id},
        [
            {"$set": {
                "votes": {"$add": ["$votes", 1]},
                "rating_count": {"$add": ["$rating_count", 1]},
                "rating": {"$round": [{"$divide": [{"$add": [{"$multiply": ["$rating", "$rating_count"]}, 5]},
                                                   {"$add": ["$rating_count", 1]}]}, 2]},
            }},
            {"$set": {"verified": {"$gte": ["$votes", VERIFY_THRESHOLD]}}},
        ],
        projection={"_id": 0}, return_document=ReturnDocument.AFTER)
    return updated


@api_router.get("/votes/{device_id}", response_model=List[str])
async def device_votes(device_id: str):
    rows = await db.votes.find({"device_id": device_id}, {"_id": 0, "spot_id": 1}).to_list(1000)
    return [r["spot_id"] for r in rows]


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed_spots()


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
