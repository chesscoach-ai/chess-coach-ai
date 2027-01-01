from io import BytesIO
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import preview


class LocalPreview(unittest.TestCase):
    def test_isolated_environment(self):
        with patch.dict(os.environ, {"OPENAI_API_KEY": "test", "STRIPE_SECRET_KEY": "test",
                                     "DATABASE_URL": "test", "NOX_BETA_INVITES": "test", "AUTH_SECRET": "test", "NODE_OPTIONS": "test"}):
            env = preview.environment()
        self.assertTrue({"OPENAI_API_KEY", "STRIPE_SECRET_KEY", "NODE_OPTIONS"}.isdisjoint(env))
        self.assertEqual(env["DATABASE_URL"], "")
        self.assertEqual(env["NOX_LOCAL_PREVIEW"], "loopback")
        self.assertNotIn("NOX_BETA_INVITES", env)
        self.assertEqual(env["NOX_AI_ENABLED"], "false")
        self.assertEqual(env["KNIGHTLY_CHECKOUT_ENABLED"], "false")
        self.assertNotEqual(env["AUTH_SECRET"], "test")
        self.assertNotEqual(env["AUTH_SECRET"], preview.environment()["AUTH_SECRET"])
        self.assertEqual(env["BACKEND_URL"], "http://127.0.0.1:8101")

    def test_local_configuration_rejected_before_launch(self):
        with TemporaryDirectory() as folder, patch.object(preview, "ROOT", Path(folder)):
            (Path(folder) / ".env.local").touch()
            with self.assertRaisesRegex(RuntimeError, "sans fichiers"):
                preview.check()

    def test_guest_check_must_succeed_before_ready(self):
        with patch("preview.build_opener") as opener:
            request = opener.return_value.open
            for body in [b'{"allowed":false,"scope":"guest"}', b'{"allowed":true,"scope":"other"}']:
                request.return_value = BytesIO(body)
                with self.assertRaisesRegex(RuntimeError, "non confirmé"):
                    preview.ready([], "http://127.0.0.1:3000/api/academy/access", academy=True)
            request.return_value = BytesIO(b'{"allowed":true,"scope":"guest"}')
            preview.ready([], "http://127.0.0.1:3000/api/academy/access", academy=True)

    def test_busy_port_rejected(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            with patch.multiple(preview, ROOT=root, API=root, WEB=root, NEXT=Path(__file__)), \
                 patch("preview.shutil.which", return_value="node"), \
                 patch("preview.socket.socket") as sock:
                sock.return_value.__enter__.return_value.bind.side_effect = OSError()
                with self.assertRaisesRegex(RuntimeError, "3000 indisponible"):
                    preview.check()


if __name__ == "__main__":
    unittest.main()
