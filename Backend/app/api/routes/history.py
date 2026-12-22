from datetime import datetime, time, timedelta, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.api.dependencies.auth import get_current_user, require_trusted_origin
from app.api.schemas.history import (
    DailyEvaluationCount,
    EvaluationHistoryDetail,
    EvaluationHistoryItem,
    EvaluationHistoryPage,
    UsageSummary,
)
from app.db.models import EvaluationRecord, User
from app.db.session import get_db

router = APIRouter(prefix="/evaluations", tags=["Evaluation history"])


def history_item(record: EvaluationRecord) -> EvaluationHistoryItem:
    return EvaluationHistoryItem(
        id=record.id,
        filename=record.filename,
        job_title=record.job_title,
        company=record.company,
        overall_score=record.overall_score,
        recommendation=record.recommendation,
        score_status=record.score_status,
        created_at=record.created_at,
    )


@router.get("/history", response_model=EvaluationHistoryPage)
def list_history(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    search: str | None = Query(default=None, max_length=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> EvaluationHistoryPage:
    filters = [EvaluationRecord.user_id == user.id]
    query = search.strip() if search else ""
    if query:
        pattern = f"%{query}%"
        filters.append(
            EvaluationRecord.filename.ilike(pattern)
            | EvaluationRecord.job_title.ilike(pattern)
            | EvaluationRecord.company.ilike(pattern)
        )

    total = db.scalar(
        select(func.count(EvaluationRecord.id)).where(*filters)
    ) or 0
    records = db.scalars(
        select(EvaluationRecord)
        .where(*filters)
        .order_by(EvaluationRecord.created_at.desc(), EvaluationRecord.id.desc())
        .limit(limit)
        .offset(offset)
    ).all()

    return EvaluationHistoryPage(
        items=[history_item(record) for record in records],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.get("/history/{record_id}", response_model=EvaluationHistoryDetail)
def get_history_item(
    record_id: UUID,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> EvaluationHistoryDetail:
    record = db.scalar(
        select(EvaluationRecord).where(
            EvaluationRecord.id == record_id,
            EvaluationRecord.user_id == user.id,
        )
    )
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evaluation history was not found.",
        )

    item = history_item(record).model_dump()
    return EvaluationHistoryDetail(**item, evaluation=record.evaluation_data)


@router.delete(
    "/history/{record_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_trusted_origin)],
)
def delete_history_item(
    record_id: UUID,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    result = db.execute(
        delete(EvaluationRecord).where(
            EvaluationRecord.id == record_id,
            EvaluationRecord.user_id == user.id,
        )
    )
    if result.rowcount == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evaluation history was not found.",
        )
    db.commit()


@router.get("/usage", response_model=UsageSummary)
def get_usage_summary(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UsageSummary:
    total_stmt = select(
        func.count(EvaluationRecord.id),
        func.avg(EvaluationRecord.overall_score),
        func.count(EvaluationRecord.id).filter(
            EvaluationRecord.recommendation == "Strong Match"
        ),
        func.count(EvaluationRecord.id).filter(
            EvaluationRecord.recommendation == "Moderate Match"
        ),
        func.count(EvaluationRecord.id).filter(
            EvaluationRecord.recommendation == "Low Match"
        ),
    ).where(EvaluationRecord.user_id == user.id)
    total, average, strong, moderate, low = db.execute(total_stmt).one()

    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    month_count = db.scalar(
        select(func.count(EvaluationRecord.id)).where(
            EvaluationRecord.user_id == user.id,
            EvaluationRecord.created_at >= month_start,
        )
    ) or 0

    today = now.date()
    first_day = today - timedelta(days=6)
    activity_start = datetime.combine(first_day, time.min, tzinfo=timezone.utc)
    activity_rows = db.execute(
        select(
            func.date(EvaluationRecord.created_at),
            func.count(EvaluationRecord.id),
        )
        .where(
            EvaluationRecord.user_id == user.id,
            EvaluationRecord.created_at >= activity_start,
        )
        .group_by(func.date(EvaluationRecord.created_at))
    ).all()
    counts_by_day = {row[0]: row[1] for row in activity_rows}
    activity = [
        DailyEvaluationCount(
            day=first_day + timedelta(days=offset),
            count=counts_by_day.get(first_day + timedelta(days=offset), 0),
        )
        for offset in range(7)
    ]

    return UsageSummary(
        total_evaluations=total,
        evaluations_this_month=month_count,
        average_match_score=round(float(average), 1) if average is not None else None,
        strong_matches=strong,
        moderate_matches=moderate,
        low_matches=low,
        recent_activity=activity,
    )
