import json
from pathlib import Path

import pytest

import model

HERE = Path(__file__).parent
SAMPLES = json.loads((HERE / "parity_samples.json").read_text(encoding="utf-8"))


def test_slang_dictionary_is_loaded_from_the_web_folder():
    assert model.slang["gk"] == "tidak"
    assert model.slang["udh"] == "sudah"


def test_normalize_lowercases_and_drops_urls():
    assert model.normalize("Lihat HTTPS://CONTOH.COM aja") == "lihat  aja"


def test_normalize_collapses_repeated_letters():
    assert model.normalize("bagussss sekaliii") == "baguss sekalii"


def test_tokens_apply_slang_only_when_asked():
    assert "tidak" in model.tokens("gk bisa login")
    assert "gk" in model.tokens("gk bisa login", use_slang=False)


def test_personal_data_is_masked():
    masked = model.mask_personal("hubungi budi@example.com atau 081234567890")
    assert "budi@example.com" not in masked
    assert "081234567890" not in masked


def test_empty_text_is_not_forced_into_a_label():
    assert model.predict_reviews(["   "])[0]["label"] is None


@pytest.mark.parametrize("model_id", ["svm", "logreg", "nb"])
def test_python_scoring_matches_the_recorded_probabilities(model_id):
    model.load_model(model_id=model_id)
    worst = 0.0
    wrong = 0
    compared = 0
    for sample in SAMPLES:
        if not sample["text"].strip():
            continue
        expected = sample["probs"][model_id]
        got = model.predict_reviews([sample["text"]])[0]["probs"]
        if got is None:
            continue
        worst = max(worst, max(abs(a - b) for a, b in zip(got, expected)))
        if model.labels[got.index(max(got))] != model.labels[expected.index(max(expected))]:
            wrong += 1
        compared += 1
    if model_id == "nb":
        assert compared >= 2990
    else:
        assert compared + 2 == len(SAMPLES)
    assert wrong == 0
    assert worst < 1e-6


def test_three_models_are_loaded_from_one_folder():
    for model_id in ("svm", "logreg", "nb"):
        loaded = model.load_model(model_id=model_id)
        assert loaded["n_cols"] > 0
    model.load_model(model_id="svm")
